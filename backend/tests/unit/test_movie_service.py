import pytest
from unittest.mock import Mock, MagicMock
from sqlalchemy.orm import Session
from src.services.movie_service import MovieService
from src.models.movie import Movie


class TestMovieService:
    """Test cases for MovieService CRUD operations."""
    
    @pytest.fixture
    def mock_db(self):
        """Create a mock database session."""
        return Mock(spec=Session)
    
    @pytest.fixture
    def movie_service(self, mock_db):
        """Create a MovieService instance with mock database."""
        return MovieService(mock_db)
    
    @pytest.fixture
    def sample_movie_data(self):
        """Sample movie data for testing."""
        return {
            'title': 'The Matrix',
            'year': 1999,
            'genre': 'Action',
            'watched_status': False
        }
    
    @pytest.fixture
    def sample_movie(self):
        """Sample Movie instance for testing."""
        movie = Movie(
            id=1,
            title='The Matrix',
            year=1999,
            genre='Action',
            watched_status=False
        )
        return movie
    
    def test_create_movie_success(self, movie_service, mock_db, sample_movie_data):
        """Test successful movie creation."""
        # Mock the database query for duplicate check
        mock_db.query.return_value.filter.return_value.first.return_value = None
        
        # Mock the movie object returned after creation
        created_movie = Movie(**sample_movie_data, id=1)
        mock_db.refresh.return_value = None
        
        result = movie_service.create_movie(sample_movie_data)
        
        # Verify database operations
        mock_db.add.assert_called_once()
        mock_db.commit.assert_called_once()
        mock_db.refresh.assert_called_once()
        
        # Verify the result
        assert result.title == sample_movie_data['title']
        assert result.year == sample_movie_data['year']
        assert result.genre == sample_movie_data['genre']
        assert result.watched_status == sample_movie_data['watched_status']
    
    def test_create_movie_missing_title(self, movie_service, sample_movie_data):
        """Test movie creation with missing title."""
        sample_movie_data.pop('title')
        
        with pytest.raises(ValueError, match="Title is required"):
            movie_service.create_movie(sample_movie_data)
    
    def test_create_movie_missing_year(self, movie_service, sample_movie_data):
        """Test movie creation with missing year."""
        sample_movie_data.pop('year')
        
        with pytest.raises(ValueError, match="Year is required"):
            movie_service.create_movie(sample_movie_data)
    
    def test_create_movie_missing_genre(self, movie_service, sample_movie_data):
        """Test movie creation with missing genre."""
        sample_movie_data.pop('genre')
        
        with pytest.raises(ValueError, match="Genre is required"):
            movie_service.create_movie(sample_movie_data)
    
    def test_create_movie_invalid_year_too_low(self, movie_service, sample_movie_data):
        """Test movie creation with year below 1900."""
        sample_movie_data['year'] = 1899
        
        with pytest.raises(ValueError, match="Year must be between 1900 and 2025"):
            movie_service.create_movie(sample_movie_data)
    
    def test_create_movie_invalid_year_too_high(self, movie_service, sample_movie_data):
        """Test movie creation with year above 2025."""
        sample_movie_data['year'] = 2026
        
        with pytest.raises(ValueError, match="Year must be between 1900 and 2025"):
            movie_service.create_movie(sample_movie_data)
    
    def test_create_movie_invalid_year_type(self, movie_service, sample_movie_data):
        """Test movie creation with non-integer year."""
        sample_movie_data['year'] = "1999"
        
        with pytest.raises(ValueError, match="Year must be between 1900 and 2025"):
            movie_service.create_movie(sample_movie_data)
    
    def test_create_movie_duplicate_title(self, movie_service, mock_db, sample_movie_data):
        """Test movie creation with duplicate title."""
        # Mock existing movie found
        existing_movie = Movie(title='The Matrix', year=1999, genre='Action')
        mock_db.query.return_value.filter.return_value.first.return_value = existing_movie
        
        with pytest.raises(ValueError, match="Movie with title 'The Matrix' already exists"):
            movie_service.create_movie(sample_movie_data)
    
    def test_create_movie_strips_whitespace(self, movie_service, mock_db):
        """Test that movie creation strips whitespace from title and genre."""
        movie_data = {
            'title': '  The Matrix  ',
            'year': 1999,
            'genre': '  Action  ',
            'watched_status': False
        }
        
        # Mock the database query for duplicate check
        mock_db.query.return_value.filter.return_value.first.return_value = None
        
        result = movie_service.create_movie(movie_data)
        
        assert result.title == 'The Matrix'
        assert result.genre == 'Action'
    
    def test_get_movie_success(self, movie_service, mock_db, sample_movie):
        """Test successful movie retrieval by ID."""
        mock_db.query.return_value.filter.return_value.first.return_value = sample_movie
        
        result = movie_service.get_movie(1)
        
        assert result == sample_movie
        mock_db.query.assert_called_once_with(Movie)
    
    def test_get_movie_not_found(self, movie_service, mock_db):
        """Test movie retrieval when movie doesn't exist."""
        mock_db.query.return_value.filter.return_value.first.return_value = None
        
        result = movie_service.get_movie(999)
        
        assert result is None
    
    def test_get_movies_all(self, movie_service, mock_db, sample_movie):
        """Test retrieving all movies."""
        movies = [sample_movie]
        mock_db.query.return_value.order_by.return_value.all.return_value = movies
        
        result = movie_service.get_movies()
        
        assert result == movies
        mock_db.query.assert_called_once_with(Movie)
    
    def test_get_movies_with_genre_filter(self, movie_service, mock_db, sample_movie):
        """Test retrieving movies with genre filter."""
        movies = [sample_movie]
        mock_query = Mock()
        mock_db.query.return_value = mock_query
        mock_query.filter.return_value.order_by.return_value.all.return_value = movies
        
        result = movie_service.get_movies(genre='Action')
        
        assert result == movies
        mock_db.query.assert_called_once_with(Movie)
    
    def test_update_movie_success(self, movie_service, mock_db, sample_movie):
        """Test successful movie update."""
        mock_db.query.return_value.filter.return_value.first.return_value = sample_movie
        
        update_data = {'watched_status': True}
        result = movie_service.update_movie(1, update_data)
        
        assert result == sample_movie
        assert sample_movie.watched_status is True
        mock_db.commit.assert_called_once()
        mock_db.refresh.assert_called_once()
    
    def test_update_movie_not_found(self, movie_service, mock_db):
        """Test movie update when movie doesn't exist."""
        mock_db.query.return_value.filter.return_value.first.return_value = None
        
        result = movie_service.update_movie(999, {'watched_status': True})
        
        assert result is None
    
    def test_update_movie_title_duplicate(self, movie_service, mock_db, sample_movie):
        """Test movie update with duplicate title."""
        # Mock the movie to update
        mock_db.query.return_value.filter.return_value.first.return_value = sample_movie
        
        # Mock existing movie with same title
        existing_movie = Movie(title='New Title', year=2000, genre='Drama')
        mock_db.query.return_value.filter.return_value.first.return_value = existing_movie
        
        update_data = {'title': 'New Title'}
        
        with pytest.raises(ValueError, match="Movie with title 'New Title' already exists"):
            movie_service.update_movie(1, update_data)
    
    def test_update_movie_invalid_year(self, movie_service, mock_db, sample_movie):
        """Test movie update with invalid year."""
        mock_db.query.return_value.filter.return_value.first.return_value = sample_movie
        
        update_data = {'year': 1899}
        
        with pytest.raises(ValueError, match="Year must be between 1900 and 2025"):
            movie_service.update_movie(1, update_data)
    
    def test_update_movie_strips_whitespace(self, movie_service, mock_db, sample_movie):
        """Test that movie update strips whitespace."""
        mock_db.query.return_value.filter.return_value.first.return_value = sample_movie
        
        update_data = {
            'title': '  New Title  ',
            'genre': '  Drama  '
        }
        
        result = movie_service.update_movie(1, update_data)
        
        assert sample_movie.title == 'New Title'
        assert sample_movie.genre == 'Drama'
    
    def test_delete_movie_success(self, movie_service, mock_db, sample_movie):
        """Test successful movie deletion."""
        mock_db.query.return_value.filter.return_value.first.return_value = sample_movie
        
        result = movie_service.delete_movie(1)
        
        assert result is True
        mock_db.delete.assert_called_once_with(sample_movie)
        mock_db.commit.assert_called_once()
    
    def test_delete_movie_not_found(self, movie_service, mock_db):
        """Test movie deletion when movie doesn't exist."""
        mock_db.query.return_value.filter.return_value.first.return_value = None
        
        result = movie_service.delete_movie(999)
        
        assert result is False
        mock_db.delete.assert_not_called()
    
    def test_get_movie_count_all(self, movie_service, mock_db):
        """Test getting count of all movies."""
        mock_db.query.return_value.count.return_value = 5
        
        result = movie_service.get_movie_count()
        
        assert result == 5
        mock_db.query.assert_called_once_with(Movie)
    
    def test_get_movie_count_with_genre(self, movie_service, mock_db):
        """Test getting count of movies with genre filter."""
        mock_query = Mock()
        mock_db.query.return_value = mock_query
        mock_query.filter.return_value.count.return_value = 3
        
        result = movie_service.get_movie_count(genre='Action')
        
        assert result == 3
        mock_db.query.assert_called_once_with(Movie)
    
    def test_get_genres(self, movie_service, mock_db):
        """Test getting all unique genres."""
        mock_db.query.return_value.distinct.return_value.all.return_value = [
            ('Action',), ('Drama',), ('Comedy',)
        ]
        
        result = movie_service.get_genres()
        
        assert result == ['Action', 'Drama', 'Comedy']
        mock_db.query.assert_called_once_with(Movie.genre)
    
    def test_get_genres_with_none_values(self, movie_service, mock_db):
        """Test getting genres with None values filtered out."""
        mock_db.query.return_value.distinct.return_value.all.return_value = [
            ('Action',), (None,), ('Drama',), ('',)
        ]
        
        result = movie_service.get_genres()
        
        assert result == ['Action', 'Drama']
