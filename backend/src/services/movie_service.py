from typing import List, Optional, Dict, Any
from sqlalchemy.orm import Session
from sqlalchemy import func
from ..models.movie import Movie


class MovieService:
    """Service class for Movie CRUD operations."""
    
    def __init__(self, db: Session):
        self.db = db
    
    def create_movie(self, movie_data: Dict[str, Any]) -> Movie:
        """Create a new movie."""
        # Validate required fields
        if not movie_data.get('title'):
            raise ValueError("Title is required")
        if not movie_data.get('year'):
            raise ValueError("Year is required")
        if not movie_data.get('genre'):
            raise ValueError("Genre is required")
        
        # Validate year range
        year = movie_data['year']
        if not isinstance(year, int) or year < 1900 or year > 2025:
            raise ValueError("Year must be between 1900 and 2025")
        
        # Check for duplicate title (case-insensitive)
        existing_movie = self.db.query(Movie).filter(
            func.lower(Movie.title) == func.lower(movie_data['title'])
        ).first()
        
        if existing_movie:
            raise ValueError(f"Movie with title '{movie_data['title']}' already exists")
        
        # Create new movie
        movie = Movie(
            title=movie_data['title'].strip(),
            year=year,
            genre=movie_data['genre'].strip(),
            watched_status=movie_data.get('watched_status', False)
        )
        
        self.db.add(movie)
        self.db.commit()
        self.db.refresh(movie)
        
        return movie
    
    def get_movie(self, movie_id: int) -> Optional[Movie]:
        """Get a movie by ID."""
        return self.db.query(Movie).filter(Movie.id == movie_id).first()
    
    def get_movies(self, genre: Optional[str] = None) -> List[Movie]:
        """Get all movies, optionally filtered by genre."""
        query = self.db.query(Movie)
        
        if genre:
            query = query.filter(func.lower(Movie.genre) == func.lower(genre))
        
        return query.order_by(Movie.created_at.desc()).all()
    
    def update_movie(self, movie_id: int, update_data: Dict[str, Any]) -> Optional[Movie]:
        """Update a movie."""
        movie = self.get_movie(movie_id)
        if not movie:
            return None
        
        # Update fields if provided
        if 'title' in update_data:
            new_title = update_data['title'].strip()
            if new_title != movie.title:
                # Check for duplicate title (case-insensitive)
                existing_movie = self.db.query(Movie).filter(
                    func.lower(Movie.title) == func.lower(new_title),
                    Movie.id != movie_id
                ).first()
                
                if existing_movie:
                    raise ValueError(f"Movie with title '{new_title}' already exists")
                
                movie.title = new_title
        
        if 'year' in update_data:
            year = update_data['year']
            if not isinstance(year, int) or year < 1900 or year > 2025:
                raise ValueError("Year must be between 1900 and 2025")
            movie.year = year
        
        if 'genre' in update_data:
            movie.genre = update_data['genre'].strip()
        
        if 'watched_status' in update_data:
            movie.watched_status = bool(update_data['watched_status'])
        
        self.db.commit()
        self.db.refresh(movie)
        
        return movie
    
    def delete_movie(self, movie_id: int) -> bool:
        """Delete a movie."""
        movie = self.get_movie(movie_id)
        if not movie:
            return False
        
        self.db.delete(movie)
        self.db.commit()
        
        return True
    
    def get_movie_count(self, genre: Optional[str] = None) -> int:
        """Get the count of movies, optionally filtered by genre."""
        query = self.db.query(Movie)
        
        if genre:
            query = query.filter(func.lower(Movie.genre) == func.lower(genre))
        
        return query.count()
    
    def get_genres(self) -> List[str]:
        """Get all unique genres."""
        genres = self.db.query(Movie.genre).distinct().all()
        return [genre[0] for genre in genres if genre[0]]
