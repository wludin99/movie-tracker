#!/usr/bin/env python3
"""
Sample data seeding script for Movie Tracker App.

This script populates the database with sample movies for testing and development.
"""

import sys
import os
from pathlib import Path

# Add the src directory to the Python path
sys.path.insert(0, str(Path(__file__).parent.parent / "src"))

from sqlalchemy.orm import Session
from database import get_db, engine
from models.movie import Movie
from services.movie_service import MovieService


def get_sample_movies():
    """Return a list of sample movies to seed the database."""
    return [
        {
            "title": "The Matrix",
            "year": 1999,
            "genre": "Action",
            "watched_status": False
        },
        {
            "title": "Inception",
            "year": 2010,
            "genre": "Sci-Fi",
            "watched_status": True
        },
        {
            "title": "The Dark Knight",
            "year": 2008,
            "genre": "Action",
            "watched_status": True
        },
        {
            "title": "Pulp Fiction",
            "year": 1994,
            "genre": "Crime",
            "watched_status": False
        },
        {
            "title": "Forrest Gump",
            "year": 1994,
            "genre": "Drama",
            "watched_status": True
        },
        {
            "title": "The Shawshank Redemption",
            "year": 1994,
            "genre": "Drama",
            "watched_status": True
        },
        {
            "title": "The Godfather",
            "year": 1972,
            "genre": "Crime",
            "watched_status": False
        },
        {
            "title": "Star Wars: Episode IV - A New Hope",
            "year": 1977,
            "genre": "Sci-Fi",
            "watched_status": True
        },
        {
            "title": "The Lord of the Rings: The Fellowship of the Ring",
            "year": 2001,
            "genre": "Fantasy",
            "watched_status": True
        },
        {
            "title": "Goodfellas",
            "year": 1990,
            "genre": "Crime",
            "watched_status": False
        },
        {
            "title": "The Silence of the Lambs",
            "year": 1991,
            "genre": "Thriller",
            "watched_status": True
        },
        {
            "title": "Toy Story",
            "year": 1995,
            "genre": "Animation",
            "watched_status": True
        },
        {
            "title": "The Lion King",
            "year": 1994,
            "genre": "Animation",
            "watched_status": True
        },
        {
            "title": "Jurassic Park",
            "year": 1993,
            "genre": "Adventure",
            "watched_status": False
        },
        {
            "title": "Back to the Future",
            "year": 1985,
            "genre": "Sci-Fi",
            "watched_status": True
        },
        {
            "title": "The Terminator",
            "year": 1984,
            "genre": "Action",
            "watched_status": False
        },
        {
            "title": "Alien",
            "year": 1979,
            "genre": "Horror",
            "watched_status": True
        },
        {
            "title": "The Exorcist",
            "year": 1973,
            "genre": "Horror",
            "watched_status": False
        },
        {
            "title": "Casablanca",
            "year": 1942,
            "genre": "Romance",
            "watched_status": True
        },
        {
            "title": "Gone with the Wind",
            "year": 1939,
            "genre": "Drama",
            "watched_status": False
        }
    ]


def clear_existing_data(db: Session):
    """Clear existing movies from the database."""
    print("Clearing existing movies...")
    db.query(Movie).delete()
    db.commit()
    print("Existing movies cleared.")


def seed_movies(db: Session, movies_data: list):
    """Seed the database with sample movies."""
    movie_service = MovieService(db)
    created_count = 0
    skipped_count = 0
    
    print(f"Seeding {len(movies_data)} movies...")
    
    for movie_data in movies_data:
        try:
            movie = movie_service.create_movie(movie_data)
            print(f"✓ Created: {movie.title} ({movie.year}) - {movie.genre}")
            created_count += 1
        except ValueError as e:
            print(f"✗ Skipped: {movie_data['title']} - {e}")
            skipped_count += 1
        except Exception as e:
            print(f"✗ Error creating {movie_data['title']}: {e}")
            skipped_count += 1
    
    print(f"\nSeeding complete!")
    print(f"Created: {created_count} movies")
    print(f"Skipped: {skipped_count} movies")


def main():
    """Main function to seed the database."""
    print("Movie Tracker App - Database Seeding Script")
    print("=" * 50)
    
    try:
        # Get database session
        db = next(get_db())
        
        # Get sample movies data
        sample_movies = get_sample_movies()
        
        # Ask user if they want to clear existing data
        existing_count = db.query(Movie).count()
        if existing_count > 0:
            response = input(f"\nFound {existing_count} existing movies. Clear them first? (y/N): ")
            if response.lower() in ['y', 'yes']:
                clear_existing_data(db)
            else:
                print("Keeping existing movies and adding new ones...")
        
        # Seed the database
        seed_movies(db, sample_movies)
        
        # Show final count
        final_count = db.query(Movie).count()
        print(f"\nTotal movies in database: {final_count}")
        
        # Show genre distribution
        print("\nGenre distribution:")
        genres = db.query(Movie.genre).distinct().all()
        for genre_tuple in genres:
            genre = genre_tuple[0]
            count = db.query(Movie).filter(Movie.genre == genre).count()
            print(f"  {genre}: {count} movies")
        
        # Show watched status distribution
        watched_count = db.query(Movie).filter(Movie.watched_status == True).count()
        unwatched_count = db.query(Movie).filter(Movie.watched_status == False).count()
        print(f"\nWatched status:")
        print(f"  Watched: {watched_count} movies")
        print(f"  Not watched: {unwatched_count} movies")
        
    except Exception as e:
        print(f"Error: {e}")
        sys.exit(1)
    finally:
        db.close()


if __name__ == "__main__":
    main()
