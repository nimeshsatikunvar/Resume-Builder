from fastapi import FastAPI, APIRouter, File, UploadFile, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Dict, Any
import uuid
from datetime import datetime
import tempfile
import shutil
from resume_analyzer import ResumeAnalyzer

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ.get('MONGO_URL', 'mongodb://localhost:27017/')
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ.get('DB_NAME', 'resume_builder')]

# Initialize Resume Analyzer
resume_analyzer = ResumeAnalyzer()

# Create the main app
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Define Models
class StatusCheck(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=datetime.utcnow)

class StatusCheckCreate(BaseModel):
    client_name: str

class ATSRequest(BaseModel):
    resume_data: Dict[str, Any]

class ImproveTextRequest(BaseModel):
    text: str

# Existing routes
@api_router.get("/")
async def root():
    return {"message": "Resume Builder API"}

@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_dict = input.dict()
    status_obj = StatusCheck(**status_dict)
    _ = await db.status_checks.insert_one(status_obj.dict())
    return status_obj

@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    status_checks = await db.status_checks.find().to_list(1000)
    return [StatusCheck(**status_check) for status_check in status_checks]

# Resume Analysis Endpoints
@api_router.post("/analyze-resume")
async def analyze_resume(file: UploadFile = File(...)):
    """Analyze uploaded resume (PDF or DOCX)"""
    try:
        # Validate file type
        allowed_types = [
            "application/pdf",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        ]
        if file.content_type not in allowed_types:
            raise HTTPException(
                status_code=400,
                detail="Only PDF and DOCX files are supported"
            )
        
        # Save file temporarily
        suffix = os.path.splitext(file.filename)[1]
        with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as temp_file:
            content = await file.read()
            temp_file.write(content)
            temp_path = temp_file.name
        
        try:
            # Analyze resume
            result = await resume_analyzer.analyze_resume(temp_path, file.content_type)
            return {"success": True, "data": result}
        finally:
            # Clean up temp file
            if os.path.exists(temp_path):
                os.unlink(temp_path)
    
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Resume analysis error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/calculate-ats-score")
async def calculate_ats_score(request: ATSRequest):
    """Calculate ATS score for existing resume data"""
    try:
        result = await resume_analyzer.calculate_ats_score(request.resume_data)
        return {"success": True, "data": result}
    except Exception as e:
        logger.error(f"ATS calculation error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/improve-bullet")
async def improve_bullet_point(request: ImproveTextRequest):
    """Improve a bullet point using AI with Resume Writer brain"""
    try:
        result = await resume_analyzer.improve_bullet_point(request.text)
        return {"success": True, "improved_text": result}
    except Exception as e:
        logger.error(f"Bullet point improvement error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# LinkedIn OAuth Endpoints
@api_router.post("/linkedin/callback")
async def linkedin_callback(data: dict):
    """Handle LinkedIn OAuth callback"""
    try:
        import requests
        
        code = data.get('code')
        redirect_uri = data.get('redirect_uri')
        
        if not code:
            raise HTTPException(status_code=400, detail="Missing authorization code")
        
        # Exchange code for access token
        token_url = "https://www.linkedin.com/oauth/v2/accessToken"
        token_data = {
            'grant_type': 'authorization_code',
            'code': code,
            'redirect_uri': redirect_uri,
            'client_id': os.getenv('LINKEDIN_CLIENT_ID'),
            'client_secret': os.getenv('LINKEDIN_CLIENT_SECRET'),
        }
        
        token_response = requests.post(token_url, data=token_data)
        if not token_response.ok:
            raise HTTPException(status_code=400, detail="Failed to get access token")
        
        token_info = token_response.json()
        access_token = token_info.get('access_token')
        
        # Get user profile
        profile_url = "https://api.linkedin.com/v2/userinfo"
        headers = {'Authorization': f'Bearer {access_token}'}
        profile_response = requests.get(profile_url, headers=headers)
        
        if not profile_response.ok:
            raise HTTPException(status_code=400, detail="Failed to get user profile")
        
        user_profile = profile_response.json()
        
        return {
            "success": True,
            "user": {
                "name": user_profile.get('name'),
                "email": user_profile.get('email'),
                "picture": user_profile.get('picture'),
                "linkedin_id": user_profile.get('sub'),
            }
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"LinkedIn callback error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("startup")
async def startup_db_client():
    logger.info("Starting up...")
    logger.info(f"MongoDB connected: {mongo_url}")

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
