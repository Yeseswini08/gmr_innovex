from fastapi import FastAPI, HTTPException, status, Query, UploadFile, File, Form, Request, Path
from fastapi.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime
import os
from dotenv import load_dotenv
from bson import ObjectId
import orjson
import importlib
from bson import Binary
import base64

# Dynamically import boto3 and botocore.exceptions
_boto3_spec = importlib.util.find_spec('boto3')
if _boto3_spec:
    boto3 = importlib.import_module('boto3')
else:
    boto3 = None

try:
    _botocore_exceptions = importlib.import_module('botocore.exceptions')
    ClientError = getattr(_botocore_exceptions, 'ClientError', Exception)
except Exception:
    ClientError = Exception
import uuid
from io import BytesIO

# Load environment variables safely
try:
    environment = os.environ.get("ENVIRONMENT", "local")
    render_env = os.environ.get("RENDER")
    
    if render_env:
        print("🚀 Running in PRODUCTION mode (Render)")
    else:
        if os.path.exists(".env.local"):
            load_dotenv(".env.local")
        elif os.path.exists(".env"):
            load_dotenv(".env")
except Exception as e:
    print(f"⚠️ Warning: Could not load .env file: {e}")

app = FastAPI(title="Pilot Pulse API", version="1.0.0")

from fastapi.responses import ORJSONResponse
app.default_response_class = ORJSONResponse

@app.on_event("startup")
async def startup_event():
    await create_indexes()

ALLOWED_ORIGINS = os.getenv("ALLOWED_ORIGINS", 
    "http://localhost:8080,http://localhost:3000,http://127.0.0.1:8080,http://127.0.0.1:3000,https://projects-2-4rox.onrender.com,https://projects-frontend-nk5x.onrender.com,https://projects-plum-delta.vercel.app/"
).split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
)

MONGODB_URL = os.getenv("MONGODB_URI", "mongodb+srv://gmrinnovex:oEctBDKgyYAW7X1V@cluster0.x3yj2db.mongodb.net/")
if not MONGODB_URL:
    raise ValueError("MONGODB_URI environment variable is not set")

client = AsyncIOMotorClient(MONGODB_URL)
db = client.pilot_pulse
projects_collection = db.projects
engagements_collection = db.engagements

# AWS S3 Configuration
AWS_ACCESS_KEY_ID = os.getenv("AWS_ACCESS_KEY_ID")
AWS_SECRET_ACCESS_KEY = os.getenv("AWS_SECRET_ACCESS_KEY")
AWS_REGION = os.getenv("AWS_REGION", "us-east-1")
AWS_S3_BUCKET_NAME = os.getenv("AWS_S3_BUCKET_NAME")
AWS_CLOUDFRONT_DOMAIN = os.getenv("AWS_CLOUDFRONT_DOMAIN")

s3_client = None
if AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY and AWS_S3_BUCKET_NAME:
    try:
        s3_client = boto3.client('s3', aws_access_key_id=AWS_ACCESS_KEY_ID, aws_secret_access_key=AWS_SECRET_ACCESS_KEY, region_name=AWS_REGION)
    except Exception as e:
        print(f"⚠️ S3 Init Error: {e}")

async def upload_file_to_s3(file: UploadFile, folder: str = "engagements") -> Optional[str]:
    if not s3_client: raise HTTPException(status_code=503, detail="S3 not configured")
    try:
        file_extension = os.path.splitext(file.filename)[1] if file.filename else ""
        unique_filename = f"{folder}/{uuid.uuid4()}{file_extension}"
        file_content = await file.read()
        s3_client.put_object(Bucket=AWS_S3_BUCKET_NAME, Key=unique_filename, Body=file_content, ContentType=file.content_type or "application/octet-stream")
        return f"https://{AWS_CLOUDFRONT_DOMAIN}/{unique_filename}" if AWS_CLOUDFRONT_DOMAIN else f"https://{AWS_S3_BUCKET_NAME}.s3.{AWS_REGION}.amazonaws.com/{unique_filename}"
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

async def delete_file_from_s3(file_url: str) -> bool:
    if not s3_client: return False
    try:
        key = file_url.split("/")[-1]
        s3_client.delete_object(Bucket=AWS_S3_BUCKET_NAME, Key=key)
        return True
    except: return False

async def create_indexes():
    try:
        await projects_collection.create_index("status")
        await projects_collection.create_index("startupName")
        print("✅ MongoDB indexes created")
    except Exception as e: print(f"⚠️ Index Error: {e}")

def project_list_helper(project) -> dict:
    return {
        "id": str(project["_id"]),
        "name": project["name"],
        "status": project["status"],
        "businessSegment": project["businessSegment"],
        "location": project.get("location", ""),
        "owner": project["owner"],
        "innovexSpoc": project["innovexSpoc"],
        "commencementDate": project["commencementDate"],
        "duration": project["duration"],
        "deploymentLikelihood": project["deploymentLikelihood"],
        "businessImpact": project["businessImpact"],
        "priority": project.get("priority"),
        "startupName": project["startupName"],
        "startupStage": project.get("startupStage",""),
        "kpis": project.get("kpis", {"operationalEfficiency": 0, "userExperience": 0, "complianceSafety": 0}),
        "scalabilityScore": {
    "technical": map_scalability(project.get("scalabilityScore", {}).get("technical", "")),
    "operational": map_scalability(project.get("scalabilityScore", {}).get("operational", "")),
    "integration": map_scalability(project.get("scalabilityScore", {}).get("integration", ""))
}

    }

# Pydantic models
class ProgressUpdate(BaseModel):
    id: str
    author: str
    date: str
    update: str

class ScalabilityScore(BaseModel):
    technical: str
    operational: str
    integration: str

class KPIs(BaseModel):
    operationalEfficiency: int
    userExperience: int
    complianceSafety: int

class ProjectBase(BaseModel):
    name: str
    objective: str
    owner: str
    innovexSpoc: str
    status: str
    businessSegment: str
    commencementDate: str
    duration: int
    inOut: str
    deploymentLikelihood: str
    businessImpact: str
    scalabilityScore: ScalabilityScore
    kpis: KPIs
    nextSteps: Optional[str] = ""
    startupName: str
    startupDescription: str
    startupWebsite: Optional[str] = ""
    startupLocation: Optional[str] = ""
    startupStage: Optional[str] = ""
    fundingRaised: Optional[str] = ""
    incubationDetails: Optional[str] = ""
    founderName: Optional[str] = ""
    founderEmail: Optional[str] = ""
    founderPhone: Optional[str] = ""
    photos: List[str] = []
    progressUpdates: List[ProgressUpdate] = []
    priority: Optional[int] = None
    customKpis: Optional[List[dict]] = []
    location: str
    techDescription: Optional[str] = ""
    strategicSelection: Optional[str] = ""
    businessImpactDescription: Optional[str] = ""
    techTypes: Optional[List[str]] = []
    files: List[dict] = []

class ProjectCreate(ProjectBase): pass
class ProjectResponse(ProjectBase): id: str
def map_scalability(value: str) -> int:
    mapping = {
        "High": 80,
        "Medium": 50,
        "Low": 20
    }
    return mapping.get(value, 0)

def project_helper(project) -> dict:
    files = []
    for f in project.get("files", []):
        data = f["data"]
        if isinstance(data, Binary):
            data = base64.b64encode(data).decode("utf-8")
        files.append({
            "name": f["name"],
            "type": f["type"],
            "data": data
        })
    return {
        "id": str(project["_id"]),
        "name": project["name"],
        "objective": project.get("objective", ""),
        "owner": project["owner"],
        "innovexSpoc": project["innovexSpoc"],
        "status": project["status"],
        "businessSegment": project["businessSegment"],
        "commencementDate": project["commencementDate"],
        "duration": project["duration"],
        "inOut": project["inOut"],
        "deploymentLikelihood": project["deploymentLikelihood"],
        "businessImpact": project["businessImpact"],
        "scalabilityScore": project["scalabilityScore"],
        "kpis": project["kpis"],
        "nextSteps": project.get("nextSteps", ""),
        "startupName": project["startupName"],
        "startupDescription": project["startupDescription"],
        "startupWebsite": project.get("startupWebsite", ""),
        "startupLocation": project.get("startupLocation", ""),
        "startupStage": project.get("startupStage", ""),
        "fundingRaised": project.get("fundingRaised", ""),
        "incubationDetails": project.get("incubationDetails", ""),
        "founderName": project.get("founderName", ""),
        "founderEmail": project.get("founderEmail", ""),
        "founderPhone": project.get("founderPhone", ""),
        "photos": project.get("photos", []),
        "progressUpdates": project.get("progressUpdates", []),
        "priority": project.get("priority"),
        "customKpis": project.get("customKpis", []),
        "location": project.get("location", ""),
        "techDescription": project.get("techDescription", ""),
        "strategicSelection": project.get("strategicSelection", ""),
        "businessImpactDescription": project.get("businessImpactDescription", ""),
        "techTypes": project.get("techTypes", []),
        "files": project.get("files", []),
    }

class ProjectList(BaseModel):
    id: str
    name: str
    status: str
    businessSegment: str
    location: str
    owner: str
    innovexSpoc: str
    commencementDate: str
    duration: int
    deploymentLikelihood: str
    businessImpact: str
    priority: Optional[int] = None
    startupName: str
    startupStage: Optional[str] = None
    kpis: Optional[dict] = None
    scalabilityScore: Optional[dict] = None

# Routes
@app.get("/api/projects/list", response_model=List[ProjectList])
async def get_projects_list(
    status: Optional[str] = None,
    business_segment: Optional[str] = None,
    deployment_likelihood: Optional[str] = None,
    business_impact: Optional[str] = None,
    location: Optional[str] = None,
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    search: Optional[str] = None
):
    filter_query = {}
    if status: filter_query["status"] = status
    if business_segment: filter_query["businessSegment"] = business_segment
    if deployment_likelihood: filter_query["deploymentLikelihood"] = deployment_likelihood
    if business_impact: filter_query["businessImpact"] = business_impact
    if location: filter_query["location"] = location
    if search: filter_query["name"] = {"$regex": search, "$options": "i"}
    
    skip = (page - 1) * limit
    projects = []
    cursor = projects_collection.find(filter_query).skip(skip).limit(limit)
    async for document in cursor:
        projects.append(project_list_helper(document))
    return projects

@app.get("/api/projects/{project_id}", response_model=ProjectResponse)
async def get_project(project_id: str):
    if not ObjectId.is_valid(project_id): raise HTTPException(status_code=400, detail="Invalid ID")
    project = await projects_collection.find_one({"_id": ObjectId(project_id)})
    if not project: raise HTTPException(status_code=404, detail="Not found")
    return project_helper(project)

@app.post("/api/projects", response_model=ProjectResponse, status_code=201)
async def create_project(project: ProjectCreate):
    project_dict = project.model_dump(exclude_unset=True)
    result = await projects_collection.insert_one(project_dict)
    created = await projects_collection.find_one({"_id": result.inserted_id})
    return project_helper(created)

@app.put("/api/projects/{project_id}")
async def update_project(project_id: str, project_data: dict):
    # Validate ObjectId format (prevents crashes on invalid IDs)
    if not ObjectId.is_valid(project_id):
        raise HTTPException(status_code=400, detail="Invalid project ID")
    
    # Check if project exists (return 404 if not, matching GET behavior)
    project = await projects_collection.find_one({"_id": ObjectId(project_id)})
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    # Remove _id to avoid conflicts
    project_data.pop("_id", None)
    
    # Update the project
    await projects_collection.update_one(
        {"_id": ObjectId(project_id)},
        {"$set": project_data}
    )
    
    # Fetch and return the updated project
    updated_project = await projects_collection.find_one({"_id": ObjectId(project_id)})
    if not updated_project:
        raise HTTPException(status_code=500, detail="Failed to retrieve updated project")
    
    return project_helper(updated_project)
@app.delete("/api/projects/{project_id}")
async def delete_project(project_id: str):
    if not ObjectId.is_valid(project_id): raise HTTPException(status_code=400, detail="Invalid ID")
    result = await projects_collection.delete_one({"_id": ObjectId(project_id)})
    if result.deleted_count == 0: raise HTTPException(status_code=404, detail="Not found")
    return {"message": "Deleted"}
@app.post("/api/upload/file")
async def upload_file(file: UploadFile = File(...)):
    file_url = await upload_file_to_s3(file)
    return {
        "name": file.filename,
        "type": file.content_type,
        "data": file_url
    }
@app.post("/api/projects/{project_id}/upload_file")
async def upload_file_to_mongo(project_id: str, file: UploadFile = File(...)):
    if not ObjectId.is_valid(project_id):
        raise HTTPException(status_code=400, detail="Invalid project ID")

    data = await file.read()
    file_doc = {
        "name": file.filename,
        "data": Binary(data),
        "type": file.content_type
    }

    # Push file to project's files array
    await projects_collection.update_one(
        {"_id": ObjectId(project_id)},
        {"$push": {"files": file_doc}}
    )

    return {"message": "File uploaded successfully"}
@app.get("/api/projects/{project_id}/files")
async def get_project_files(project_id: str):
    if not ObjectId.is_valid(project_id):
        raise HTTPException(status_code=400, detail="Invalid project ID")

    project = await projects_collection.find_one({"_id": ObjectId(project_id)})
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    files = project.get("files", [])
    # Convert binary data to base64 for frontend download
    result = []
    for f in files:
        result.append({
            "name": f["name"],
            "type": f["type"],
            "data": base64.b64encode(f["data"]).decode("utf-8")
        })

    return result
# --- UPDATED STARTUP MODELS AND ROUTES ---

class ProjectSummary(BaseModel):
    id: str
    name: str

class StartupResponse(BaseModel):
    id: str
    startupName: str
    founderName: Optional[str]
    founderPhone: Optional[str]
    founderEmail: Optional[str]
    domain: str
    startupLocation: Optional[str]
    startupStage: Optional[str]
    startupWebsite: Optional[str]
    fundingRaised: Optional[str]
    projects: List[ProjectSummary]  # Changed to return list of project objects
    projectCount: int

@app.get("/api/startups/{startup_id}", response_model=StartupResponse)
async def get_startup(startup_id: str = Path(..., description="Startup ID")):
    try:
        if not ObjectId.is_valid(startup_id):
            raise HTTPException(status_code=400, detail="Invalid startup ID")

        # Fetch the base project to get the startup name and metadata
        project_doc = await projects_collection.find_one({"_id": ObjectId(startup_id)})
        if not project_doc:
            raise HTTPException(status_code=404, detail="Project not found")

        startup_name = project_doc.get("startupName")
        if not startup_name:
            raise HTTPException(status_code=404, detail="Startup name missing")

        # Fetch ALL projects belonging to this startup to get their titles and IDs
        cursor = projects_collection.find({"startupName": startup_name}, {"name": 1, "_id": 1})
        projects_list = []
        async for doc in cursor:
            projects_list.append(ProjectSummary(
                id=str(doc["_id"]),
                name=doc.get("name", "Untitled Project")
            ))

        return StartupResponse(
            id=str(project_doc["_id"]),
            startupName=startup_name,
            founderName=project_doc.get("founderName"),
            founderPhone=project_doc.get("founderPhone"),
            founderEmail=project_doc.get("founderEmail"),
            domain=project_doc.get("businessSegment", "N/A"),
            startupLocation=project_doc.get("startupLocation"),
            startupStage=project_doc.get("startupStage"),
            startupWebsite=project_doc.get("startupWebsite"),
            fundingRaised=project_doc.get("fundingRaised"),
            projects=projects_list,
            projectCount=len(projects_list)
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching startup: {str(e)}")

@app.get("/api/startups", response_model=List[StartupResponse])
async def get_startups(search: Optional[str] = None):
    filter_query = {"startupName": {"$exists": True, "$ne": ""}}
    if search:
        filter_query["$or"] = [{"startupName": {"$regex": search, "$options": "i"}}, {"founderName": {"$regex": search, "$options": "i"}}]
    
    startup_map = {}
    cursor = projects_collection.find(filter_query)
    async for doc in cursor:
        name = doc["startupName"].strip()
        key = name.lower()
        pid = str(doc["_id"])
        proj_obj = ProjectSummary(id=pid, name=doc.get("name", "Untitled"))
        
        if key not in startup_map:
            startup_map[key] = {
                "id": pid, "startupName": name, "founderName": doc.get("founderName"),
                "founderPhone": doc.get("founderPhone"), "founderEmail": doc.get("founderEmail"),
                "domain": doc.get("businessSegment", "N/A"), "startupLocation": doc.get("startupLocation"),
                "startupStage": doc.get("startupStage"), "startupWebsite": doc.get("startupWebsite"),
                "fundingRaised": doc.get("fundingRaised"), "projects": [proj_obj], "projectCount": 1
            }
        else:
            startup_map[key]["projects"].append(proj_obj)
            startup_map[key]["projectCount"] += 1

    return list(startup_map.values())

# --- REST OF THE CODE (ENGAGEMENTS, HEALTH, ETC.) ---

class EngagementBase(BaseModel):
    title: str
    engagementType: str
    location: str
    date: str
    description: Optional[str] = ""
    participants: Optional[str] = ""
    internalType: Optional[str] = None
    photos: List[str] = []
    videos: List[str] = []
    progressUpdates: List[ProgressUpdate] = []
    createdBy: str
    createdAt: str = datetime.utcnow().isoformat()

class EngagementCreate(EngagementBase): pass
class EngagementResponse(EngagementBase): id: str

def engagement_helper(engagement) -> dict:
    return {
        "id": str(engagement["_id"]),
        "title": engagement.get("title", ""),
        "engagementType": engagement.get("engagementType", ""),
        "location": engagement.get("location", ""),
        "date": engagement.get("date", ""),
        "description": engagement.get("description", ""),
        "participants": engagement.get("participants", ""),
        "internalType": engagement.get("internalType"),
        "photos": engagement.get("photos", []),
        "videos": engagement.get("videos", []),
        "progressUpdates": engagement.get("progressUpdates", []),
        "createdBy": engagement.get("createdBy", ""),
        "createdAt": engagement.get("createdAt", datetime.utcnow().isoformat())
    }

@app.post("/api/engagements", response_model=EngagementResponse, status_code=201)
async def create_engagement(engagement: EngagementCreate):
    result = await engagements_collection.insert_one(engagement.model_dump(exclude_none=True))
    created = await engagements_collection.find_one({"_id": result.inserted_id})
    return engagement_helper(created)

@app.get("/api/engagements", response_model=List[EngagementResponse])
async def get_engagements(engagement_type: Optional[str] = None):
    filter_query = {"engagementType": engagement_type} if engagement_type else {}
    engagements = []
    cursor = engagements_collection.find(filter_query).sort("date", -1)
    async for doc in cursor: engagements.append(engagement_helper(doc))
    return engagements

@app.post("/api/engagements/upload/photo")
async def upload_photo(file: UploadFile = File(...)):
    return {"url": await upload_file_to_s3(file, folder="engagements/photos")}
@app.post("/api/engagements/upload/file")
async def upload_file(file: UploadFile = File(...)):
    return {"url": await upload_file_to_s3(file, folder="engagements/files")}

@app.get("/health")
async def health_check():
    await projects_collection.count_documents({})
    return {"status": "healthy", "database": "connected"}

@app.get("/api/keepalive")
async def keep_alive():
    return {"status": "alive"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)