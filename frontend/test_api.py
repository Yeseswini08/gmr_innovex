import requests
import json
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Get API URL from environment variable
API_URL = os.getenv('VITE_API_URL', 'https://projects-2-4rox.onrender.com/api')

# Test data for creating a project
test_project = {
    "name": "Test Project",
    "description": "This is a test project description",
    "objective": "Test objective",
    "owner": "Test Owner",
    "innovexSpoc": "Test SPOC",
    "status": "Commercial Discussion Underway",
    "businessSegment": "Aero Commercial",
    "commencementDate": "2024-01-01",
    "duration": 90,
    "inOut": "Inside out",
    "deploymentLikelihood": "Medium",
    "businessImpact": "Short-term",
    "scalabilityScore": {
        "technical": "Medium",
        "operational": "Medium",
        "integration": "Medium"
    },
    "kpis": {
        "operationalEfficiency": 75,
        "userExperience": 80,
        "complianceSafety": 85
    },
    "nextSteps": "Continue testing",
    "startupName": "Test Startup",
    "startupDescription": "A test startup description",
    "startupWebsite": "https://teststartup.com",
    "photos": [],
    "progressUpdates": [],
    "priority": 1,
    "location": "Hyderabad"
}

def test_create_project():
    """Test creating a project"""
    try:
        response = requests.post(
            f"{API_URL}/projects",
            headers={"Content-Type": "application/json"},
            json=test_project
        )
        
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.text}")
        
        if response.status_code == 201:
            print("✅ Project created successfully!")
            project_data = response.json()
            print(f"Project ID: {project_data.get('id')}")
            print(f"Description: {project_data.get('description')}")
            print(f"Objective: {project_data.get('objective')}")
            return project_data.get('id')
        else:
            print("❌ Failed to create project")
            return None
            
    except Exception as e:
        print(f"Error: {e}")
        return None

def test_filtered_projects():
    """Test the filtered projects endpoint"""
    print("\n🔍 Testing filtered projects endpoint...")
    
    # Test location filter
    print("\n📍 Testing location filter (Hyderabad):")
    response = requests.get(f"{API_URL}/projects?location=Hyderabad")
    if response.status_code == 200:
        projects = response.json()
        print(f"✅ Found {len(projects)} projects in Hyderabad")
        for project in projects:
            print(f"  - {project['name']} ({project['location']})")
    else:
        print(f"❌ Location filter failed: {response.status_code}")
    
    # Test business segment filter
    print("\n🏢 Testing business segment filter (Aero Commercial):")
    response = requests.get(f"{API_URL}/projects?business_segment=Aero%20Commercial")
    if response.status_code == 200:
        projects = response.json()
        print(f"✅ Found {len(projects)} projects in Aero Commercial")
        for project in projects:
            print(f"  - {project['name']} ({project['businessSegment']})")
    else:
        print(f"❌ Business segment filter failed: {response.status_code}")
    
    # Test combined filters
    print("\n🔗 Testing combined filters (Hyderabad + Aero Commercial):")
    response = requests.get(f"{API_URL}/projects?location=Hyderabad&business_segment=Aero%20Commercial")
    if response.status_code == 200:
        projects = response.json()
        print(f"✅ Found {len(projects)} projects matching both filters")
        for project in projects:
            print(f"  - {project['name']} ({project['location']}, {project['businessSegment']})")
    else:
        print(f"❌ Combined filters failed: {response.status_code}")

def test_all_projects():
    """Test getting all projects"""
    print("\n📋 Testing get all projects endpoint...")
    response = requests.get(f"{API_URL}/projects")
    if response.status_code == 200:
        projects = response.json()
        print(f"✅ Found {len(projects)} total projects")
        for project in projects:
            print(f"  - {project['name']} ({project['location']}, {project['businessSegment']})")
    else:
        print(f"❌ Get all projects failed: {response.status_code}")

# Run tests
if __name__ == "__main__":
    print("🚀 Starting API tests...")
    
    # Test creating a project
    project_id = test_create_project()
    
    # Test filtered endpoints
    test_filtered_projects()
    
    # Test getting all projects
    test_all_projects()
    
    print("\n✨ API tests completed!") 