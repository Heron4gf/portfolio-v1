from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .router.generate import router as generate_router
from .router.journey import router as journey_router
from .router.resume import router as resume_router
from .router.projects import router as projects_router
import os

app = FastAPI(
    title="AI Generation API",
    description="API for generating AI responses using OpenAI",
    version="1.0.0"
)

# Get CORS origins from environment variable, default to "*" for development
cors_origins = os.getenv("CORS_ORIGINS", "*")
# Handle comma-separated list of origins
if cors_origins == "*":
    allow_origins = ["*"]
else:
    allow_origins = [origin.strip() for origin in cors_origins.split(",")]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allow_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(generate_router)
app.include_router(journey_router)
app.include_router(resume_router)
app.include_router(projects_router)


@app.get("/")
async def root():
    """Root endpoint for health check."""
    return {"message": "AI Generation API is running"}


@app.get("/health")
async def health_check():
    """Health check endpoint."""
    return {"status": "healthy"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
