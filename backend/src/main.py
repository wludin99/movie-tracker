from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import logging

from .database import create_tables
from .api.movies import router as movies_router

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Create FastAPI app
app = FastAPI(
    title="Movie Tracker API",
    description="A simple API for tracking movies",
    version="1.0.0"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000", 
        "http://127.0.0.1:3000",
        "http://localhost:5173", 
        "http://127.0.0.1:5173",
        "http://192.168.1.13:5173"  # Network access
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(movies_router)

# Create database tables on startup
@app.on_event("startup")
async def startup_event():
    logger.info("Starting Movie Tracker API...")
    create_tables()
    logger.info("Database tables created successfully")


@app.get("/")
async def root():
    """Root endpoint with API information."""
    return {
        "message": "Movie Tracker API",
        "version": "1.0.0",
        "docs": "/docs"
    }


@app.get("/health")
async def health_check():
    """Health check endpoint."""
    return {"status": "healthy"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
