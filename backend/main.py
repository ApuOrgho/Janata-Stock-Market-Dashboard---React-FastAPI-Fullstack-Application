"""
Janata Wifi FastAPI Backend
Main entry point for the backend application
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import logging

# Import routers and database configuration
from app.db import engine, Base
from app.routers import data_router

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


# Create database tables on startup
@asynccontextmanager
async def lifespan(app: FastAPI):
    """Manage app lifecycle"""
    try:
        # Startup: Create tables
        Base.metadata.create_all(bind=engine)
        logger.info("Database tables created successfully")
    except Exception as e:
        logger.error(f"Error creating database tables: {str(e)}")
        # Don't fail startup, just log the error
    yield
    # Shutdown
    logger.info("App shutting down")


# Initialize FastAPI app
app = FastAPI(
    title="Janata Wifi API",
    description="Full-stack React + Python API for stock market data",
    version="1.0.0",
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url="/openapi.json",
    openapi_tags=[
        {
            "name": "stock-data",
            "description": "Stock market data operations",
        },
    ],
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify allowed origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(data_router.router, prefix="/api/v1", tags=["data"])


@app.get("/")
def root():
    """Root endpoint - API welcome message"""
    return {
        "message": "Janata Wifi API: Welcome! For API, use /api/v1/* endpoints",
        "status": "running",
        "docs": "/docs",
        "health": "/health"
    }


@app.get("/health")
def health_check():
    """Health check endpoint"""
    return {"status": "healthy", "service": "Janata Wifi API"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
