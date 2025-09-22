"""
Contract test for POST /movies endpoint.

This test validates the API contract for creating new movies.
Tests MUST fail before implementation (TDD approach).
"""

import pytest
from httpx import AsyncClient
from fastapi.testclient import TestClient


class TestMoviesPost:
    """Test suite for POST /movies endpoint contract validation."""

    def test_post_movies_creates_movie_returns_201(self):
        """Test that POST /movies creates a movie and returns 201."""
        client = TestClient(app=None)  # Will be replaced with actual app
        
        movie_data = {
            "title": "The Matrix",
            "year": 1999,
            "genre": "Action"
        }
        
        response = client.post("/movies", json=movie_data)
        
        assert response.status_code == 201
        data = response.json()
        
        # Validate response structure
        assert "id" in data
        assert data["title"] == "The Matrix"
        assert data["year"] == 1999
        assert data["genre"] == "Action"
        assert data["watched_status"] is False
        assert "created_at" in data
        assert "updated_at" in data

    def test_post_movies_duplicate_title_returns_409(self):
        """Test that POST /movies with duplicate title returns 409."""
        client = TestClient(app=None)  # Will be replaced with actual app
        
        movie_data = {
            "title": "The Matrix",
            "year": 1999,
            "genre": "Action"
        }
        
        # First request should succeed
        response1 = client.post("/movies", json=movie_data)
        assert response1.status_code == 201
        
        # Second request with same title should fail
        response2 = client.post("/movies", json=movie_data)
        assert response2.status_code == 409
        assert "detail" in response2.json()

    def test_post_movies_missing_title_returns_400(self):
        """Test that POST /movies without title returns 400."""
        client = TestClient(app=None)  # Will be replaced with actual app
        
        movie_data = {
            "year": 1999,
            "genre": "Action"
        }
        
        response = client.post("/movies", json=movie_data)
        
        assert response.status_code == 400
        assert "detail" in response.json()

    def test_post_movies_missing_year_returns_400(self):
        """Test that POST /movies without year returns 400."""
        client = TestClient(app=None)  # Will be replaced with actual app
        
        movie_data = {
            "title": "The Matrix",
            "genre": "Action"
        }
        
        response = client.post("/movies", json=movie_data)
        
        assert response.status_code == 400
        assert "detail" in response.json()

    def test_post_movies_missing_genre_returns_400(self):
        """Test that POST /movies without genre returns 400."""
        client = TestClient(app=None)  # Will be replaced with actual app
        
        movie_data = {
            "title": "The Matrix",
            "year": 1999
        }
        
        response = client.post("/movies", json=movie_data)
        
        assert response.status_code == 400
        assert "detail" in response.json()

    def test_post_movies_invalid_year_returns_400(self):
        """Test that POST /movies with invalid year returns 400."""
        client = TestClient(app=None)  # Will be replaced with actual app
        
        # Test year too old
        movie_data_old = {
            "title": "Old Movie",
            "year": 1800,
            "genre": "Drama"
        }
        
        response = client.post("/movies", json=movie_data_old)
        assert response.status_code == 400
        
        # Test year too new
        movie_data_future = {
            "title": "Future Movie",
            "year": 2030,
            "genre": "Sci-Fi"
        }
        
        response = client.post("/movies", json=movie_data_future)
        assert response.status_code == 400

    def test_post_movies_empty_title_returns_400(self):
        """Test that POST /movies with empty title returns 400."""
        client = TestClient(app=None)  # Will be replaced with actual app
        
        movie_data = {
            "title": "",
            "year": 1999,
            "genre": "Action"
        }
        
        response = client.post("/movies", json=movie_data)
        
        assert response.status_code == 400
        assert "detail" in response.json()

    def test_post_movies_empty_genre_returns_400(self):
        """Test that POST /movies with empty genre returns 400."""
        client = TestClient(app=None)  # Will be replaced with actual app
        
        movie_data = {
            "title": "The Matrix",
            "year": 1999,
            "genre": ""
        }
        
        response = client.post("/movies", json=movie_data)
        
        assert response.status_code == 400
        assert "detail" in response.json()

    def test_post_movies_response_schema_validation(self):
        """Test that successful POST response matches OpenAPI schema."""
        client = TestClient(app=None)  # Will be replaced with actual app
        
        movie_data = {
            "title": "Inception",
            "year": 2010,
            "genre": "Sci-Fi"
        }
        
        response = client.post("/movies", json=movie_data)
        
        assert response.status_code == 201
        data = response.json()
        
        # Validate response structure matches Movie schema
        required_fields = ["id", "title", "year", "genre", "watched_status", "created_at", "updated_at"]
        for field in required_fields:
            assert field in data
        
        # Validate data types
        assert isinstance(data["id"], int)
        assert isinstance(data["title"], str)
        assert isinstance(data["year"], int)
        assert isinstance(data["genre"], str)
        assert isinstance(data["watched_status"], bool)
        assert isinstance(data["created_at"], str)
        assert isinstance(data["updated_at"], str)

    @pytest.mark.asyncio
    async def test_post_movies_async_client(self):
        """Test POST /movies with async client for performance validation."""
        async with AsyncClient(app=None, base_url="http://test") as client:
            movie_data = {
                "title": "The Dark Knight",
                "year": 2008,
                "genre": "Action"
            }
            
            response = await client.post("/movies", json=movie_data)
            
            assert response.status_code == 201
            data = response.json()
            assert data["title"] == "The Dark Knight"
