from sqlalchemy import Column, Integer, String, Boolean, DateTime, Index
from sqlalchemy.sql import func
from datetime import datetime
from .base import Base


class Movie(Base):
    """Movie model for the Movie Tracker App."""
    
    __tablename__ = 'movies'
    
    # Primary fields
    id = Column(Integer, primary_key=True, autoincrement=True)
    title = Column(String(255), nullable=False)
    year = Column(Integer, nullable=False)
    genre = Column(String(100), nullable=False)
    watched_status = Column(Boolean, nullable=False, default=False)
    
    # Timestamps
    created_at = Column(DateTime, nullable=False, default=func.now())
    updated_at = Column(DateTime, nullable=False, default=func.now(), onupdate=func.now())
    
    # Indexes for performance
    __table_args__ = (
        Index('idx_movies_genre', 'genre'),
        Index('idx_movies_watched_status', 'watched_status'),
        Index('idx_movies_title_lower', func.lower('title')),
    )
    
    def __repr__(self):
        return f"<Movie(id={self.id}, title='{self.title}', year={self.year}, genre='{self.genre}', watched={self.watched_status})>"
    
    def to_dict(self):
        """Convert Movie instance to dictionary."""
        return {
            'id': self.id,
            'title': self.title,
            'year': self.year,
            'genre': self.genre,
            'watched_status': self.watched_status,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None,
        }
    
    @classmethod
    def from_dict(cls, data):
        """Create Movie instance from dictionary."""
        return cls(
            title=data.get('title'),
            year=data.get('year'),
            genre=data.get('genre'),
            watched_status=data.get('watched_status', False)
        )
