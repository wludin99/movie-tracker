import pytest
from datetime import datetime
from src.models.movie import Movie


class TestMovieModel:
    """Test cases for Movie model validation and methods."""
    
    def test_movie_creation_with_valid_data(self):
        """Test creating a movie with valid data."""
        movie = Movie(
            title="The Matrix",
            year=1999,
            genre="Action",
            watched_status=False
        )
        
        assert movie.title == "The Matrix"
        assert movie.year == 1999
        assert movie.genre == "Action"
        assert movie.watched_status is False
        assert movie.created_at is not None
        assert movie.updated_at is not None
    
    def test_movie_creation_with_defaults(self):
        """Test creating a movie with default values."""
        movie = Movie(
            title="Inception",
            year=2010,
            genre="Sci-Fi"
        )
        
        assert movie.title == "Inception"
        assert movie.year == 2010
        assert movie.genre == "Sci-Fi"
        assert movie.watched_status is False  # Default value
        assert movie.created_at is not None
        assert movie.updated_at is not None
    
    def test_movie_to_dict(self):
        """Test converting movie to dictionary."""
        movie = Movie(
            id=1,
            title="The Dark Knight",
            year=2008,
            genre="Action",
            watched_status=True,
            created_at=datetime(2025, 1, 27, 10, 0, 0),
            updated_at=datetime(2025, 1, 27, 10, 0, 0)
        )
        
        movie_dict = movie.to_dict()
        
        expected = {
            'id': 1,
            'title': 'The Dark Knight',
            'year': 2008,
            'genre': 'Action',
            'watched_status': True,
            'created_at': '2025-01-27T10:00:00',
            'updated_at': '2025-01-27T10:00:00'
        }
        
        assert movie_dict == expected
    
    def test_movie_to_dict_with_none_timestamps(self):
        """Test converting movie to dictionary with None timestamps."""
        movie = Movie(
            id=1,
            title="Pulp Fiction",
            year=1994,
            genre="Crime",
            watched_status=False,
            created_at=None,
            updated_at=None
        )
        
        movie_dict = movie.to_dict()
        
        assert movie_dict['created_at'] is None
        assert movie_dict['updated_at'] is None
    
    def test_movie_from_dict(self):
        """Test creating movie from dictionary."""
        data = {
            'title': 'Forrest Gump',
            'year': 1994,
            'genre': 'Drama',
            'watched_status': True
        }
        
        movie = Movie.from_dict(data)
        
        assert movie.title == 'Forrest Gump'
        assert movie.year == 1994
        assert movie.genre == 'Drama'
        assert movie.watched_status is True
    
    def test_movie_from_dict_with_defaults(self):
        """Test creating movie from dictionary with missing fields."""
        data = {
            'title': 'The Shawshank Redemption',
            'year': 1994,
            'genre': 'Drama'
        }
        
        movie = Movie.from_dict(data)
        
        assert movie.title == 'The Shawshank Redemption'
        assert movie.year == 1994
        assert movie.genre == 'Drama'
        assert movie.watched_status is False  # Default value
    
    def test_movie_repr(self):
        """Test movie string representation."""
        movie = Movie(
            id=1,
            title="The Godfather",
            year=1972,
            genre="Crime",
            watched_status=True
        )
        
        expected = "<Movie(id=1, title='The Godfather', year=1972, genre='Crime', watched=True)>"
        assert repr(movie) == expected
    
    def test_movie_title_validation(self):
        """Test that title field accepts string values."""
        movie = Movie(
            title="A Very Long Movie Title That Should Still Be Valid",
            year=2020,
            genre="Drama"
        )
        
        assert movie.title == "A Very Long Movie Title That Should Still Be Valid"
    
    def test_movie_year_validation(self):
        """Test that year field accepts integer values."""
        movie = Movie(
            title="Test Movie",
            year=2025,
            genre="Action"
        )
        
        assert movie.year == 2025
        assert isinstance(movie.year, int)
    
    def test_movie_genre_validation(self):
        """Test that genre field accepts string values."""
        movie = Movie(
            title="Test Movie",
            year=2020,
            genre="Sci-Fi"
        )
        
        assert movie.genre == "Sci-Fi"
    
    def test_movie_watched_status_boolean(self):
        """Test that watched_status field accepts boolean values."""
        # Test True
        movie1 = Movie(
            title="Movie 1",
            year=2020,
            genre="Action",
            watched_status=True
        )
        assert movie1.watched_status is True
        
        # Test False
        movie2 = Movie(
            title="Movie 2",
            year=2020,
            genre="Action",
            watched_status=False
        )
        assert movie2.watched_status is False
    
    def test_movie_timestamps_auto_generated(self):
        """Test that timestamps are automatically generated."""
        movie = Movie(
            title="Test Movie",
            year=2020,
            genre="Action"
        )
        
        # Timestamps should be set by SQLAlchemy defaults
        assert movie.created_at is not None
        assert movie.updated_at is not None
        assert isinstance(movie.created_at, datetime)
        assert isinstance(movie.updated_at, datetime)
