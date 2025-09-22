"""
Contract test for PATCH /movies/{id} endpoint.

This test validates the API contract for updating movie watched status.
Tests MUST fail before implementation (TDD approach).
"""

import pytest
from httpx import AsyncClient
from fastapi.testclient import TestClient


class TestMoviesPatch:
    """Test suite for PATCH /movies/{id} endpoint contract validation."""

    def test_patch_movies_updates_watched_status_returns_200(self):
        """Test that PATCH /movies/{id} updates watched status and returns 200."""
        client = TestClient(app=None)  # Will be replaced with actual app
        
        # First create a movie
        movie_data = {
            "title": "The Matrix",
            "year": 1999,
            "genre": "Action"
        }
        create_response = client.post("/movies", json=movie_data)
        assert create_response.status_code == 201
        movie_id = create_response.json()["id"]
        
        # Update watched status
        update_data = {"watched_status": True}
        response = client.patch(f"/movies/{movie_id}", json=update_data)
        
        assert response.status_code == 200
        data = response.json()
        
        # Validate response structure
        assert data["id"] == movie_id
        assert data["title"] == "The Matrix"
        assert data["watched_status"] is True
        assert "updated_at" in data

    def test_patch_movies_nonexistent_id_returns_404(self):
        """Test that PATCH /movies/{id} with non-existent ID returns 404."""
        client = TestClient(app=None)  # Will be replaced with actual app
        
        update_data = {"watched_status": True}
        response = client.patch("/movies/99999", json=update_data)
        
        assert response.status_code == 404
        assert "detail" in response.json()

    def test_patch_movies_missing_watched_status_returns_400(self):
        """Test that PATCH /movies/{id} without watched_status returns 400."""
        client = TestClient(app=None)  # Will be replaced with actual app
        
        # First create a movie
        movie_data = {
            "title": "Inception",
            "year": 2010,
            "genre": "Sci-Fi"
        }
        create_response = client.post("/movies", json=movie_data)
        assert create_response.status_code == 201
        movie_id = create_response.json()["id"]
        
        # Try to update without watched_status
        update_data = {}
        response = client.patch(f"/movies/{movie_id}", json=update_data)
        
        assert response.status_code == 400
        assert "detail" in response.json()

    def test_patch_movies_invalid_watched_status_type_returns_400(self):
        """Test that PATCH /movies/{id} with invalid watched_status type returns 400."""
        client = TestClient(app=None)  # Will be replaced with actual app
        
        # First create a movie
        movie_data = {
            "title": "Pulp Fiction",
            "year": 1994,
            "genre": "Crime"
        }
        create_response = client.post("/movies", json=movie_data)
        assert create_response.status_code == 201
        movie_id = create_response.json()["id"]
        
        # Try to update with invalid type
        update_data = {"watched_status": "yes"}  # Should be boolean
        response = client.patch(f"/movies/{movie_id}", json=update_data)
        
        assert response.status_code == 400
        assert "detail" in response.json()

    def test_patch_movies_toggle_watched_status(self):
        """Test that PATCH /movies/{id} can toggle watched status multiple times."""
        client = TestClient(app=None)  # Will be replaced with actual app
        
        # First create a movie
        movie_data = {
            "title": "Forrest Gump",
            "year": 1994,
            "genre": "Drama"
        }
        create_response = client.post("/movies", json=movie_data)
        assert create_response.status_code == 201
        movie_id = create_response.json()["id"]
        
        # Initially should be False
        assert create_response.json()["watched_status"] is False
        
        # Toggle to True
        update_data = {"watched_status": True}
        response1 = client.patch(f"/movies/{movie_id}", json=update_data)
        assert response1.status_code == 200
        assert response1.json()["watched_status"] is True
        
        # Toggle back to False
        update_data = {"watched_status": False}
        response2 = client.patch(f"/movies/{movie_id}", json=update_data)
        assert response2.status_code == 200
        assert response2.json()["watched_status"] is False

    def test_patch_movies_response_schema_validation(self):
        """Test that PATCH response matches OpenAPI schema."""
        client = TestClient(app=None)  # Will be replaced with actual app
        
        # First create a movie
        movie_data = {
            "title": "The Dark Knight",
            "year": 2008,
            "genre": "Action"
        }
        create_response = client.post("/movies", json=movie_data)
        assert create_response.status_code == 201
        movie_id = create_response.json()["id"]
        
        # Update watched status
        update_data = {"watched_status": True}
        response = client.patch(f"/movies/{movie_id}", json=update_data)
        
        assert response.status_code == 200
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

    def test_patch_movies_invalid_id_format_returns_422(self):
        """Test that PATCH /movies/{id} with invalid ID format returns 422."""
        client = TestClient(app=None)  # Will be replaced with actual app
        
        update_data = {"watched_status": True}
        response = client.patch("/movies/invalid", json=update_data)
        
        assert response.status_code == 422
        assert "detail" in response.json()

    @pytest.mark.asyncio
    async def test_patch_movies_async_client(self):
        """Test PATCH /movies/{id} with async client for performance validation."""
        async with AsyncClient(app=None, base_url="http://test") as client:
            # First create a movie
            movie_data = {
                "title": "Interstellar",
                "year": 2014,
                "genre": "Sci-Fi"
            }
            create_response = await client.post("/movies", json=movie_data)
            assert create_response.status_code == 201
            movie_id = create_response.json()["id"]
            
            # Update watched status
            update_data = {"watched_status": True}
            response = await client.patch(f"/movies/{movie_id}", json=update_data)
            
            assert response.status_code == 200
            data = response.json()
            assert data["watched_status"] is True
