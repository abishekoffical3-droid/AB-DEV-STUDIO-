from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
import os

app = FastAPI(title="AB DEV STUDIO Platform API", version="0.1.0", docs_url="/api/docs")

allowed_origins = [item.strip() for item in os.getenv("ALLOWED_ORIGINS", "").split(",") if item.strip()]
if allowed_origins:
    app.add_middleware(
        CORSMiddleware,
        allow_origins=allowed_origins,
        allow_credentials=True,
        allow_methods=["GET", "POST"],
        allow_headers=["Authorization", "Content-Type"],
    )

class ServiceStatus(BaseModel):
    name: str = "AB DEV STUDIO API"
    status: str = "operational"
    version: str = "0.1.0"

@app.get("/health", response_model=ServiceStatus)
async def health():
    return ServiceStatus()

@app.get("/api/v1/platform")
async def platform_info():
    return {
        "company": "AB DEV STUDIO",
        "country": "Nepal",
        "focus": ["software engineering", "web and mobile applications", "backend platforms", "intelligent systems"],
        "products": ["PRIYA AI", "NEXORA", "AB DEV APP STORE"],
        "status": "foundation"
    }
