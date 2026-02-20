import os
import json
from typing import Dict, Any
from emergentintegrations.llm.chat import LlmChat, UserMessage, FileContentWithMimeType
from dotenv import load_dotenv
import PyPDF2
from docx import Document
import tempfile

load_dotenv()

class ResumeAnalyzer:
    def __init__(self):
        self.api_key = os.getenv('EMERGENT_LLM_KEY')
        if not self.api_key:
            raise ValueError("EMERGENT_LLM_KEY environment variable is required")
    
    async def extract_text_from_pdf(self, file_path: str) -> str:
        """Extract text from PDF file"""
        try:
            with open(file_path, 'rb') as file:
                reader = PyPDF2.PdfReader(file)
                text = ''
                for page in reader.pages:
                    text += page.extract_text() + '\n'
                return text.strip()
        except Exception as e:
            print(f"PDF extraction error: {e}")
            return ""
    
    async def extract_text_from_docx(self, file_path: str) -> str:
        """Extract text from DOCX file"""
        try:
            doc = Document(file_path)
            text = '\n'.join([para.text for para in doc.paragraphs if para.text.strip()])
            return text.strip()
        except Exception as e:
            print(f"DOCX extraction error: {e}")
            return ""
    
    async def analyze_resume(self, file_path: str, mime_type: str) -> Dict[str, Any]:
        """Analyze resume using Gemini with file attachment"""
        try:
            # Create chat instance with Gemini (supports file attachments)
            chat = LlmChat(
                api_key=self.api_key,
                session_id=f"resume_analysis_{os.path.basename(file_path)}",
                system_message="You are an expert resume analyzer and ATS optimization specialist. Extract structured resume data and provide optimization scores."
            ).with_model("gemini", "gemini-2.5-flash")
            
            # Create file attachment
            file_content = FileContentWithMimeType(
                file_path=file_path,
                mime_type=mime_type
            )
            
            # Analysis prompt
            prompt = """Analyze this resume and extract the following information in JSON format:
            
            {
              "personal_info": {
                "name": "Full name",
                "email": "Email address",
                "phone": "Phone number",
                "location": "Location/City"
              },
              "experiences": [
                {
                  "title": "Job title",
                  "company": "Company name",
                  "location": "Location",
                  "start_date": "Start date",
                  "end_date": "End date or Present",
                  "current": true/false,
                  "description": "Job description and achievements"
                }
              ],
              "education": [
                {
                  "degree": "Degree name",
                  "institution": "University/School name",
                  "location": "Location",
                  "start_date": "Start date",
                  "end_date": "End date",
                  "description": "GPA, honors, etc"
                }
              ],
              "skills": [
                {
                  "category": "Category name (e.g., Technical Skills)",
                  "skills_list": "Comma-separated list of skills"
                }
              ],
              "ats_score": 75,
              "ats_analysis": {
                "strengths": ["List of strengths"],
                "improvements": ["List of areas to improve"],
                "missing_keywords": ["Important keywords missing"],
                "formatting_issues": ["Formatting problems for ATS"]
              }
            }
            
            Provide ONLY the JSON object, no markdown formatting or extra text.
            Calculate ATS score (0-100) based on:
            - Keyword optimization (30%)
            - Format simplicity (25%)
            - Clear section headings (20%)
            - Quantifiable achievements (15%)
            - Professional summary (10%)
            """
            
            # Send message with file
            user_message = UserMessage(
                text=prompt,
                file_contents=[file_content]
            )
            
            response = await chat.send_message(user_message)
            
            # Parse JSON from response
            # Remove markdown code blocks if present
            response_text = response.strip()
            if response_text.startswith('```'):
                # Remove markdown code blocks
                lines = response_text.split('\n')
                response_text = '\n'.join(lines[1:-1]) if len(lines) > 2 else response_text
                response_text = response_text.replace('```json', '').replace('```', '').strip()
            
            result = json.loads(response_text)
            return result
            
        except json.JSONDecodeError as e:
            print(f"JSON parse error: {e}")
            print(f"Response: {response}")
            # Return fallback with extracted text
            return await self._fallback_analysis(file_path, mime_type)
        except Exception as e:
            print(f"Analysis error: {e}")
            return await self._fallback_analysis(file_path, mime_type)
    
    async def _fallback_analysis(self, file_path: str, mime_type: str) -> Dict[str, Any]:
        """Fallback analysis using text extraction"""
        # Extract text first
        if mime_type == "application/pdf":
            text = await self.extract_text_from_pdf(file_path)
        else:
            text = await self.extract_text_from_docx(file_path)
        
        # Use OpenAI for text-based analysis
        chat = LlmChat(
            api_key=self.api_key,
            session_id=f"resume_analysis_text",
            system_message="You are an expert resume analyzer. Extract structured data from resume text."
        ).with_model("openai", "gpt-5.1")
        
        prompt = f"""Analyze this resume text and extract information in JSON format:
        
        Resume text:
        {text}
        
        Return ONLY a JSON object (no markdown) with this structure:
        {{
          "personal_info": {{"name": "", "email": "", "phone": "", "location": ""}},
          "experiences": [{{"title": "", "company": "", "location": "", "start_date": "", "end_date": "", "current": false, "description": ""}}],
          "education": [{{"degree": "", "institution": "", "location": "", "start_date": "", "end_date": "", "description": ""}}],
          "skills": [{{"category": "Technical Skills", "skills_list": ""}}],
          "ats_score": 70,
          "ats_analysis": {{
            "strengths": [],
            "improvements": [],
            "missing_keywords": [],
            "formatting_issues": []
          }}
        }}
        """
        
        response = await chat.send_message(UserMessage(text=prompt))
        response_text = response.strip().replace('```json', '').replace('```', '').strip()
        
        try:
            return json.loads(response_text)
        except:
            # Ultimate fallback
            return {
                "personal_info": {"name": "Unknown", "email": "", "phone": "", "location": ""},
                "experiences": [],
                "education": [],
                "skills": [],
                "ats_score": 50,
                "ats_analysis": {
                    "strengths": ["Resume uploaded successfully"],
                    "improvements": ["Could not parse resume structure"],
                    "missing_keywords": [],
                    "formatting_issues": ["Please review the extracted data"]
                }
            }
    
    async def calculate_ats_score(self, resume_data: Dict) -> Dict[str, Any]:
        """Calculate ATS optimization score for existing resume"""
        try:
            chat = LlmChat(
                api_key=self.api_key,
                session_id="ats_score_calc",
                system_message="You are an ATS optimization expert. Analyze resumes for ATS compatibility."
            ).with_model("openai", "gpt-5.1")
            
            prompt = f"""Analyze this resume data and provide an ATS optimization score (0-100) with detailed feedback.
            
            Resume Data:
            {json.dumps(resume_data, indent=2)}
            
            Return ONLY a JSON object:
            {{
              "ats_score": 85,
              "analysis": {{
                "strengths": ["List of strengths"],
                "improvements": ["Specific improvements needed"],
                "missing_keywords": ["Important industry keywords missing"],
                "formatting_issues": ["ATS-related formatting issues"]
              }}
            }}
            
            Consider:
            - Keyword density and relevance
            - Clear section structure
            - Quantifiable achievements
            - Standard formatting
            - Professional language
            """
            
            response = await chat.send_message(UserMessage(text=prompt))
            response_text = response.strip().replace('```json', '').replace('```', '').strip()
            return json.loads(response_text)
        except Exception as e:
            print(f"ATS score calculation error: {e}")
            return {
                "ats_score": 70,
                "analysis": {
                    "strengths": ["Standard resume format"],
                    "improvements": ["Add more quantifiable achievements"],
                    "missing_keywords": [],
                    "formatting_issues": []
                }
            }
    
    async def improve_bullet_point(self, text: str) -> str:
        """Improve a resume bullet point using AI Resume Writer brain"""
        try:
            # Resume Writer System Instructions (Pre-configured "Brain")
            system_message = """You are an expert AI Resume Writer.
Your goal: Transform casual text into professional, achievement-oriented bullet points.
Rules:
1. Use active verbs (e.g., 'Managed', 'Developed').
2. Quantify results where possible (e.g., 'Increased sales by 20%').
3. Keep it to one concise sentence per bullet.
4. Do not use clichés like 'hard worker' or 'team player'.
5. Return ONLY the improved text, no explanations."""

            chat = LlmChat(
                api_key=self.api_key,
                session_id="bullet_improve",
                system_message=system_message
            ).with_model("openai", "gpt-5.1")
            
            prompt = f"Improve this resume bullet point: {text}"
            
            response = await chat.send_message(UserMessage(text=prompt))
            return response.strip()
        except Exception as e:
            print(f"Bullet point improvement error: {e}")
            # Return original text if AI fails
            return text

