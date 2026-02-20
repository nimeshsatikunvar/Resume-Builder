#!/usr/bin/env python3
"""
Backend API Testing for Resume Builder
Tests the core backend APIs for functionality
"""

import requests
import json
import sys
import os
from typing import Dict, Any

# Backend URL from frontend .env
BACKEND_URL = "https://career-doc-scanner.preview.emergentagent.com/api"

def test_health_check():
    """Test GET /api/ - Health check endpoint"""
    print("🔍 Testing Health Check Endpoint...")
    try:
        response = requests.get(f"{BACKEND_URL}/", timeout=10)
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.json()}")
        
        if response.status_code == 200:
            data = response.json()
            if "message" in data and "Resume Builder API" in data["message"]:
                print("✅ Health check PASSED")
                return True
            else:
                print("❌ Health check FAILED - Unexpected response format")
                return False
        else:
            print(f"❌ Health check FAILED - Status code: {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ Health check FAILED - Error: {e}")
        return False

def test_improve_bullet():
    """Test POST /api/improve-bullet - Bullet point improvement"""
    print("\n🔍 Testing Bullet Point Improvement Endpoint...")
    
    test_data = {
        "text": "I worked at a cafe and served coffee."
    }
    
    try:
        response = requests.post(
            f"{BACKEND_URL}/improve-bullet",
            json=test_data,
            headers={"Content-Type": "application/json"},
            timeout=30
        )
        
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.json()}")
        
        if response.status_code == 200:
            data = response.json()
            if data.get("success") and "improved_text" in data:
                improved_text = data["improved_text"]
                print(f"Original: {test_data['text']}")
                print(f"Improved: {improved_text}")
                
                # Check if the improvement is meaningful
                if len(improved_text) > len(test_data['text']) and improved_text != test_data['text']:
                    print("✅ Bullet point improvement PASSED")
                    return True
                else:
                    print("❌ Bullet point improvement FAILED - No meaningful improvement")
                    return False
            else:
                print("❌ Bullet point improvement FAILED - Invalid response format")
                return False
        else:
            print(f"❌ Bullet point improvement FAILED - Status code: {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ Bullet point improvement FAILED - Error: {e}")
        return False

def test_calculate_ats_score():
    """Test POST /api/calculate-ats-score - ATS score calculation"""
    print("\n🔍 Testing ATS Score Calculation Endpoint...")
    
    test_data = {
        "resume_data": {
            "personal_info": {
                "name": "Sarah Johnson",
                "email": "sarah.johnson@email.com",
                "phone": "+1-555-0123",
                "location": "San Francisco, CA"
            },
            "experiences": [
                {
                    "title": "Software Engineer",
                    "company": "Google",
                    "location": "Mountain View, CA",
                    "start_date": "2022-01",
                    "end_date": "Present",
                    "current": True,
                    "description": "Developed scalable web applications using Python and React. Improved system performance by 40% through optimization."
                },
                {
                    "title": "Junior Developer",
                    "company": "Startup Inc",
                    "location": "San Francisco, CA", 
                    "start_date": "2020-06",
                    "end_date": "2021-12",
                    "current": False,
                    "description": "Built REST APIs and frontend components. Collaborated with cross-functional teams."
                }
            ],
            "education": [
                {
                    "degree": "Bachelor of Science in Computer Science",
                    "institution": "Stanford University",
                    "location": "Stanford, CA",
                    "start_date": "2016-09",
                    "end_date": "2020-05",
                    "description": "GPA: 3.8/4.0, Magna Cum Laude"
                }
            ],
            "skills": [
                {
                    "category": "Technical Skills",
                    "skills_list": "Python, JavaScript, React, Node.js, MongoDB, PostgreSQL, AWS, Docker"
                },
                {
                    "category": "Soft Skills", 
                    "skills_list": "Leadership, Communication, Problem Solving, Team Collaboration"
                }
            ]
        }
    }
    
    try:
        response = requests.post(
            f"{BACKEND_URL}/calculate-ats-score",
            json=test_data,
            headers={"Content-Type": "application/json"},
            timeout=30
        )
        
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.json()}")
        
        if response.status_code == 200:
            data = response.json()
            if data.get("success") and "data" in data:
                ats_data = data["data"]
                if "ats_score" in ats_data and "analysis" in ats_data:
                    ats_score = ats_data["ats_score"]
                    analysis = ats_data["analysis"]
                    
                    print(f"ATS Score: {ats_score}")
                    print(f"Analysis Keys: {list(analysis.keys())}")
                    
                    # Validate score is reasonable (0-100)
                    if isinstance(ats_score, (int, float)) and 0 <= ats_score <= 100:
                        print("✅ ATS score calculation PASSED")
                        return True
                    else:
                        print(f"❌ ATS score calculation FAILED - Invalid score: {ats_score}")
                        return False
                else:
                    print("❌ ATS score calculation FAILED - Missing required fields")
                    return False
            else:
                print("❌ ATS score calculation FAILED - Invalid response format")
                return False
        else:
            print(f"❌ ATS score calculation FAILED - Status code: {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ ATS score calculation FAILED - Error: {e}")
        return False

def main():
    """Run all backend tests"""
    print("🚀 Starting Resume Builder Backend API Tests")
    print(f"Backend URL: {BACKEND_URL}")
    print("=" * 60)
    
    results = []
    
    # Test 1: Health Check
    results.append(test_health_check())
    
    # Test 2: Improve Bullet Point
    results.append(test_improve_bullet())
    
    # Test 3: Calculate ATS Score
    results.append(test_calculate_ats_score())
    
    # Summary
    print("\n" + "=" * 60)
    print("📊 TEST SUMMARY")
    print("=" * 60)
    
    passed = sum(results)
    total = len(results)
    
    test_names = [
        "Health Check (/api/)",
        "Improve Bullet Point (/api/improve-bullet)",
        "Calculate ATS Score (/api/calculate-ats-score)"
    ]
    
    for i, (test_name, result) in enumerate(zip(test_names, results)):
        status = "✅ PASSED" if result else "❌ FAILED"
        print(f"{i+1}. {test_name}: {status}")
    
    print(f"\nOverall: {passed}/{total} tests passed")
    
    if passed == total:
        print("🎉 All tests PASSED!")
        return 0
    else:
        print("⚠️  Some tests FAILED!")
        return 1

if __name__ == "__main__":
    sys.exit(main())