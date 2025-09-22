from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional
import logging
from datetime import datetime
from pydantic import BaseModel, Field, validator

from ..models.movie import Movie
from ..services.movie_service import MovieService
from ..database import get_db

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

router = APIRouter(prefix="/movies", tags=["movies"])

class MovieCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=255, description="Movie title")
    year: int = Field(..., ge=1900, le=2025, description="Release year")
    genre: str = Field(..., min_length=1, max_length=100, description="Movie genre")
    watched_status: bool = Field(default=False, description="Whether the movie has been watched")

    @validator('title')
    def validate_title(cls, v):
        if not v or not v.strip():
            raise ValueError('Title cannot be empty')
        return v.strip()

    @validator('genre')
    def validate_genre(cls, v):
        if not v or not v.strip():
            raise ValueError('Genre cannot be empty')
        return v.strip()


class MovieUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=1, max_length=255, description="Movie title")
    year: Optional[int] = Field(None, ge=1900, le=2025, description="Release year")
    genre: Optional[str] = Field(None, min_length=1, max_length=100, description="Movie genre")
    watched_status: Optional[bool] = Field(None, description="Whether the movie has been watched")

    @validator('title')
    def validate_title(cls, v):
        if v is not None and (not v or not v.strip()):
            raise ValueError('Title cannot be empty')
        return v.strip() if v else v

    @validator('genre')
    def validate_genre(cls, v):
        if v is not None and (not v or not v.strip()):
            raise ValueError('Genre cannot be empty')
        return v.strip() if v else v


class MovieResponse(BaseModel):
    id: int
    title: str
    year: int
    genre: str
    watched_status: bool
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


@router.get("/", response_model=List[MovieResponse])
async def get_movies(
    genre: Optional[str] = Query(None, description="Filter movies by genre"),
    db: Session = Depends(get_db)
):
    """Get all movies, optionally filtered by genre."""
    try:
        logger.info(f"Fetching movies with genre filter: {genre}")
        movie_service = MovieService(db)
        movies = movie_service.get_movies(genre=genre)
        
        logger.info(f"Found {len(movies)} movies")
        return movies
        
    except Exception as e:
        logger.error(f"Error fetching movies: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")


@router.get("/genres", response_model=List[str])
async def get_genres(db: Session = Depends(get_db)):
    """Get all unique genres."""
    try:
        logger.info("Fetching all genres")
        movie_service = MovieService(db)
        genres = movie_service.get_genres()
        
        logger.info(f"Found {len(genres)} genres")
        return genres
        
    except Exception as e:
        logger.error(f"Error fetching genres: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")


@router.post("/", response_model=MovieResponse, status_code=201)
async def create_movie(
    movie_data: MovieCreate,
    db: Session = Depends(get_db)
):
    """Create a new movie."""
    try:
        logger.info(f"Creating movie: {movie_data.title}")
        movie_service = MovieService(db)
        
        movie = movie_service.create_movie(movie_data.model_dump())
        
        logger.info(f"Successfully created movie with ID: {movie.id}")
        return movie
        
    except ValueError as e:
        logger.warning(f"Validation error creating movie: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Error creating movie: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")


@router.get("/{movie_id}", response_model=MovieResponse)
async def get_movie(
    movie_id: int,
    db: Session = Depends(get_db)
):
    """Get a specific movie by ID."""
    try:
        logger.info(f"Fetching movie with ID: {movie_id}")
        movie_service = MovieService(db)
        movie = movie_service.get_movie(movie_id)
        
        if not movie:
            logger.warning(f"Movie with ID {movie_id} not found")
            raise HTTPException(status_code=404, detail="Movie not found")
        
        logger.info(f"Successfully fetched movie: {movie.title}")
        return movie
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error fetching movie {movie_id}: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")


@router.patch("/{movie_id}", response_model=MovieResponse)
async def update_movie(
    movie_id: int,
    movie_data: MovieUpdate,
    db: Session = Depends(get_db)
):
    """Update a movie."""
    try:
        logger.info(f"Updating movie with ID: {movie_id}")
        movie_service = MovieService(db)
        
        # Check if movie exists
        existing_movie = movie_service.get_movie(movie_id)
        if not existing_movie:
            logger.warning(f"Movie with ID {movie_id} not found")
            raise HTTPException(status_code=404, detail="Movie not found")
        
        # Update movie
        updated_movie = movie_service.update_movie(movie_id, movie_data.dict(exclude_unset=True))
        
        if not updated_movie:
            logger.warning(f"Failed to update movie with ID {movie_id}")
            raise HTTPException(status_code=404, detail="Movie not found")
        
        logger.info(f"Successfully updated movie: {updated_movie.title}")
        return updated_movie
        
    except ValueError as e:
        logger.warning(f"Validation error updating movie: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error updating movie {movie_id}: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")


@router.delete("/{movie_id}", status_code=204)
async def delete_movie(
    movie_id: int,
    db: Session = Depends(get_db)
):
    """Delete a movie."""
    try:
        logger.info(f"Deleting movie with ID: {movie_id}")
        movie_service = MovieService(db)
        
        # Check if movie exists
        existing_movie = movie_service.get_movie(movie_id)
        if not existing_movie:
            logger.warning(f"Movie with ID {movie_id} not found")
            raise HTTPException(status_code=404, detail="Movie not found")
        
        # Delete movie
        success = movie_service.delete_movie(movie_id)
        
        if not success:
            logger.warning(f"Failed to delete movie with ID {movie_id}")
            raise HTTPException(status_code=404, detail="Movie not found")
        
        logger.info(f"Successfully deleted movie with ID: {movie_id}")
        return None
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting movie {movie_id}: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")
