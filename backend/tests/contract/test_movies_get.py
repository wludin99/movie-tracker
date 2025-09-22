"""
Contract test for GET /movies endpoint.

This test validates the API contract for listing movies with optional genre filtering.
Tests MUST fail before implementation (TDD approach).
"""

import pytest
from httpx import AsyncClient
from fastapi.testclient import TestClient


class TestMoviesGet:
    """Test suite for GET /movies endpoint contract validation."""

    def test_get_movies_returns_200_with_movies_list(self):
        """Test that GET /movies returns 200 with movies array."""
        # This test will fail until the endpoint is implemented
        client = TestClient(app=None)  # Will be replaced with actual app
        
        response = client.get("/movies")
        
        assert response.status_code == 200
        data = response.json()
        assert "movies" in data
        assert isinstance(data["movies"], list)

    def test_get_movies_with_genre_filter_returns_filtered_results(self):
        """Test that GET /movies?genre=Action returns only Action movies."""
        client = TestClient(app=None)  # Will be replaced with actual app
        
        response = client.get("/movies?genre=Action")
        
        assert response.status_code == 200
        data = response.json()
        assert "movies" in data
        assert isinstance(data["movies"], list)
        
        # All returned movies should be Action genre
        for movie in data["movies"]:
            assert movie["genre"] == "Action"

    def test_get_movies_empty_database_returns_empty_list(self):
        """Test that GET /movies returns empty list when no movies exist."""
        client = TestClient(app=None)  # Will be replaced with actual app
        
        response = client.get("/movies")
        
        assert response.status_code == 200
        data = response.json()
        assert data["movies"] == []

    def test_get_movies_invalid_genre_returns_empty_list(self):
        """Test that GET /movies?genre=NonExistent returns empty list."""
        client = TestClient(app=None)  # Will be replaced with actual app
        
        response = client.get("/movies?genre=NonExistent")
        
        assert response.status_code == 200
        data = response.json()
        assert data["movies"] == []

    def test_get_movies_response_schema_validation(self):
        """Test that response matches the OpenAPI schema."""
        client = TestClient(app=None)  # Will be replaced with actual app
        
        response = client.get("/movies")
        
        assert response.status_code == 200
        data = response.json()
        
        # Validate response structure matches OpenAPI schema
        assert "movies" in data
        assert isinstance(data["movies"], list)
        
        # If movies exist, validate each movie structure
        for movie in data["movies"]:
            assert "id" in movie
            assert "title" in movie
            assert "year" in movie
            assert "genre" in movie
            assert "watched_status" in movie
            assert "created_at" in movie
            assert "updated_at" in movie
            
            # Validate data types
            assert isinstance(movie["id"], int)
            assert isinstance(movie["title"], str)
            assert isinstance(movie["year"], int)
            assert isinstance(movie["genre"], str)
            assert isinstance(movie["watched_status"], bool)
            assert isinstance(movie["created_at"], str)
            assert isinstance(movie["updated_at"], str)

    @pytest.mark.asyncio
    async def test_get_movies_async_client(self):
        """Test GET /movies with async client for performance validation."""
        # This test will fail until async implementation is ready
        async with AsyncClient(app=None, base_url="http://test") as client:
            response = await client.get("/movies")
            
            assert response.status_code == 200
            data = response.json()
            assert "movies" in data
            assert isinstance(data["movies"], list)
