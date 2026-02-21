import { Platform, NativeModules } from 'react-native';
import Constants from 'expo-constants';
import * as GeminiNano from 'gemini-nano';

// Resume Writer System Instructions (Pre-configured "Brain")
const RESUME_SYSTEM_INSTRUCTIONS = `
You are an expert AI Resume Writer.
Your goal: Transform casual text into professional, achievement-oriented bullet points.
Rules:
1. Use active verbs (e.g., 'Managed', 'Developed').
2. Quantify results where possible (e.g., 'Increased sales by 20%').
3. Keep it to one concise sentence per bullet.
4. Do not use clichés like 'hard worker' or 'team player'.
`;

const ATS_SYSTEM_INSTRUCTIONS = `
You are an ATS (Applicant Tracking System) optimization expert.
Analyze resumes for ATS compatibility and provide scores and feedback.
Consider: keyword optimization, format simplicity, clear headings, quantifiable achievements, professional summary.
Return structured JSON with ats_score (0-100), strengths, improvements, missing_keywords, formatting_issues.
`;

const CHAT_SYSTEM_INSTRUCTIONS = `
You are 'Resume Genie', an expert AI resume assistant.
Your goal is to help users write better resumes and cover letters.
Keep answers concise, professional, and encouraging.
If asked about the app, you are a local-first resume builder.
`;

interface AIResult {
  success: boolean;
  data?: any;
  error?: string;
  source: 'on-device' | 'cloud';
}

interface ATSAnalysis {
  ats_score: number;
  analysis: {
    strengths: string[];
    improvements: string[];
    missing_keywords: string[];
    formatting_issues: string[];
  };
}

class OnDeviceAIService {
  private isInitialized = false;
  private geminiNanoAvailable = false;
  private coreMLAvailable = false;

  // Backend URL for cloud fallback
  private get backendUrl(): string {
    if (Platform.OS === 'web') {
      return '/api';
    }
    return Constants.expoConfig?.extra?.backendUrl || 'http://localhost:8001/api';
  }

  /**
   * Initialize the on-device AI service
   * Checks for Gemini Nano (Android) or Core ML (iOS) availability
   */
  async initialize(): Promise<void> {
    if (this.isInitialized) return;

    try {
      if (Platform.OS === 'android') {
        try {
          // Initialize Gemini Nano module
          await GeminiNano.initialize();
          this.geminiNanoAvailable = true;
          console.log('Gemini Nano initialized successfully');
        } catch (e) {
          console.log('Gemini Nano not available or failed to initialize:', e);
          this.geminiNanoAvailable = false;
        }
      } else if (Platform.OS === 'ios') {
        // Check for Core ML availability (Legacy Native Module for now)
        const { CoreMLResume } = NativeModules;
        if (CoreMLResume) {
          try {
            const isAvailable = await CoreMLResume.checkAvailability();
            this.coreMLAvailable = isAvailable;
            console.log('Core ML available:', isAvailable);
          } catch (e) {
            console.log('Core ML not available:', e);
            this.coreMLAvailable = false;
          }
        }
      }

      this.isInitialized = true;
    } catch (error) {
      console.error('On-device AI initialization error:', error);
      this.isInitialized = true; // Mark as initialized but use cloud fallback
    }
  }

  /**
   * Check if on-device AI is available
   */
  isOnDeviceAvailable(): boolean {
    if (Platform.OS === 'android') {
      return this.geminiNanoAvailable;
    } else if (Platform.OS === 'ios') {
      return this.coreMLAvailable;
    }
    return false;
  }

  /**
   * Get the current AI source being used
   */
  getAISource(): 'gemini-nano' | 'core-ml' | 'cloud' {
    if (Platform.OS === 'android' && this.geminiNanoAvailable) {
      return 'gemini-nano';
    } else if (Platform.OS === 'ios' && this.coreMLAvailable) {
      return 'core-ml';
    }
    return 'cloud';
  }

  /**
   * Improve a resume bullet point using on-device AI or cloud fallback
   */
  async improveBulletPoint(text: string): Promise<AIResult> {
    await this.initialize();

    // Try on-device AI first
    if (Platform.OS === 'android' && this.geminiNanoAvailable) {
      try {
        const prompt = `${RESUME_SYSTEM_INSTRUCTIONS}\n\nTask: Improve this: ${text}`;
        const result = await GeminiNano.generateContent(prompt);
        return { success: true, data: result, source: 'on-device' };
      } catch (error) {
        console.log('Gemini Nano failed, falling back to cloud:', error);
      }
    }

    if (Platform.OS === 'ios' && this.coreMLAvailable) {
      try {
        const { CoreMLResume } = NativeModules;
        const result = await CoreMLResume.improveBulletPoint(text);
        return { success: true, data: result, source: 'on-device' };
      } catch (error) {
        console.log('Core ML failed, falling back to cloud:', error);
      }
    }

    // Cloud fallback
    return this.improveBulletPointCloud(text);
  }

  /**
   * Cloud-based bullet point improvement
   */
  private async improveBulletPointCloud(text: string): Promise<AIResult> {
    try {
      const response = await fetch(`${this.backendUrl}/improve-bullet`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });

      if (!response.ok) {
        throw new Error('Cloud API failed');
      }

      const data = await response.json();
      return { success: true, data: data.improved_text, source: 'cloud' };
    } catch (error: any) {
      return { success: false, error: error.message, source: 'cloud' };
    }
  }

  /**
   * Calculate ATS score using on-device AI or cloud fallback
   */
  async calculateATSScore(resumeData: any): Promise<AIResult> {
    await this.initialize();

    // Try on-device AI first
    if (Platform.OS === 'android' && this.geminiNanoAvailable) {
      try {
        const prompt = `${ATS_SYSTEM_INSTRUCTIONS}\n\nAnalyze this resume data:\n${JSON.stringify(resumeData, null, 2)}`;
        const result = await GeminiNano.generateContent(prompt);
        
        // Parse JSON from response
        const cleaned = result.replace(/```json|```/g, '').trim();
        const parsed = JSON.parse(cleaned);
        return { success: true, data: parsed, source: 'on-device' };
      } catch (error) {
        console.log('Gemini Nano ATS calculation failed, falling back to cloud:', error);
      }
    }

    if (Platform.OS === 'ios' && this.coreMLAvailable) {
      try {
        const { CoreMLResume } = NativeModules;
        const result = await CoreMLResume.calculateATSScore(JSON.stringify(resumeData));
        return { success: true, data: JSON.parse(result), source: 'on-device' };
      } catch (error) {
        console.log('Core ML ATS calculation failed, falling back to cloud:', error);
      }
    }

    // Cloud fallback
    return this.calculateATSScoreCloud(resumeData);
  }

  /**
   * Cloud-based ATS score calculation
   */
  private async calculateATSScoreCloud(resumeData: any): Promise<AIResult> {
    try {
      const response = await fetch(`${this.backendUrl}/calculate-ats-score`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resume_data: resumeData }),
      });

      if (!response.ok) {
        throw new Error('Cloud API failed');
      }

      const data = await response.json();
      return { success: true, data: data.data, source: 'cloud' };
    } catch (error: any) {
      return { success: false, error: error.message, source: 'cloud' };
    }
  }

  /**
   * Chat with Resume Genie
   */
  async chat(message: string, context?: string): Promise<AIResult> {
    await this.initialize();

    if (Platform.OS === 'android' && this.geminiNanoAvailable) {
      try {
        const prompt = `${CHAT_SYSTEM_INSTRUCTIONS}\n\nContext: ${context || 'None'}\n\nUser: ${message}\nGenie:`;
        const result = await GeminiNano.generateContent(prompt);
        return { success: true, data: result, source: 'on-device' };
      } catch (error) {
        console.log('Gemini Nano chat failed, falling back to cloud:', error);
      }
    }

    // Fallback to cloud chat (simulated or real endpoint)
    return this.chatCloud(message, context);
  }

  private async chatCloud(message: string, context?: string): Promise<AIResult> {
    // TODO: Implement actual cloud chat endpoint if needed.
    // For now, return a simple fallback response.
    return {
      success: true,
      data: "I'm having trouble connecting to my brain right now, but I'm here to help! (Cloud connection unavailable)",
      source: 'cloud'
    };
  }

  /**
   * Analyze resume from file (delegates to cloud as file handling is complex on-device)
   */
  async analyzeResumeFile(fileUri: string, mimeType: string, fileName: string): Promise<AIResult> {
    try {
      const formData = new FormData();
      
      if (Platform.OS === 'web') {
        const response = await fetch(fileUri);
        const blob = await response.blob();
        formData.append('file', blob, fileName);
      } else {
        formData.append('file', {
          uri: fileUri,
          type: mimeType,
          name: fileName,
        } as any);
      }

      const uploadResponse = await fetch(`${this.backendUrl}/analyze-resume`, {
        method: 'POST',
        body: formData,
      });

      if (!uploadResponse.ok) {
        throw new Error('Failed to analyze resume');
      }

      const result = await uploadResponse.json();
      return { success: true, data: result.data, source: 'cloud' };
    } catch (error: any) {
      return { success: false, error: error.message, source: 'cloud' };
    }
  }
}

export default new OnDeviceAIService();
