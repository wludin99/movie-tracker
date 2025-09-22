"""
Contract test for DELETE /movies/{id} endpoint.

This test validates the API contract for deleting movies.
Tests MUST fail before implementation (TDD approach).
"""

import pytest
from httpx import AsyncClient
from fastapi.testclient import TestClient


class TestMoviesDelete:
    """Test suite for DELETE /movies/{id} endpoint contract validation."""

    def test_delete_movies_removes_movie_returns_204(self):
        """Test that DELETE /movies/{id} removes movie and returns 204."""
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
        
        # Delete the movie
        response = client.delete(f"/movies/{movie_id}")
        
        assert response.status_code == 204
        assert response.content == b""  # No content for 204

    def test_delete_movies_nonexistent_id_returns_404(self):
        """Test that DELETE /movies/{id} with non-existent ID returns 404."""
        client = TestClient(app=None)  # Will be replaced with actual app
        
        response = client.delete("/movies/99999")
        
        assert response.status_code == 404
        assert "detail" in response.json()

    def test_delete_movies_invalid_id_format_returns_422(self):
        """Test that DELETE /movies/{id} with invalid ID format returns 422."""
        client = TestClient(app=None)  # Will be replaced with actual app
        
        response = client.delete("/movies/invalid")
        
        assert response.status_code == 422
        assert "detail" in response.json()

    def test_delete_movies_verifies_deletion(self):
        """Test that DELETE /movies/{id} actually removes the movie from the database."""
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
        
        # Verify movie exists
        get_response = client.get("/movies")
        assert get_response.status_code == 200
        movies = get_response.json()["movies"]
        assert any(movie["id"] == movie_id for movie in movies)
        
        # Delete the movie
        delete_response = client.delete(f"/movies/{movie_id}")
        assert delete_response.status_code == 204
        
        # Verify movie no longer exists
        get_response_after = client.get("/movies")
        assert get_response_after.status_code == 200
        movies_after = get_response_after.json()["movies"]
        assert not any(movie["id"] == movie_id for movie in movies_after)

    def test_delete_movies_multiple_movies_removes_correct_one(self):
        """Test that DELETE /movies/{id} removes only the specified movie."""
        client = TestClient(app=None)  # Will be replaced with actual app
        
        # Create multiple movies
        movies_data = [
            {"title": "The Matrix", "year": 1999, "genre": "Action"},
            {"title": "Inception", "year": 2010, "genre": "Sci-Fi"},
            {"title": "Pulp Fiction", "year": 1994, "genre": "Crime"}
        ]
        
        created_movies = []
        for movie_data in movies_data:
            create_response = client.post("/movies", json=movie_data)
            assert create_response.status_code == 201
            created_movies.append(create_response.json())
        
        # Delete the middle movie
        movie_to_delete = created_movies[1]
        delete_response = client.delete(f"/movies/{movie_to_delete['id']}")
        assert delete_response.status_code == 204
        
        # Verify only the specified movie was deleted
        get_response = client.get("/movies")
        assert get_response.status_code == 200
        remaining_movies = get_response.json()["movies"]
        
        # Should have 2 movies left
        assert len(remaining_movies) == 2
        
        # Verify the correct movies remain
        remaining_ids = [movie["id"] for movie in remaining_movies]
        assert created_movies[0]["id"] in remaining_ids
        assert created_movies[1]["id"] not in remaining_ids
        assert created_movies[2]["id"] in remaining_ids

    def test_delete_movies_already_deleted_returns_404(self):
        """Test that DELETE /movies/{id} on already deleted movie returns 404."""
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
        
        # Delete the movie
        delete_response1 = client.delete(f"/movies/{movie_id}")
        assert delete_response1.status_code == 204
        
        # Try to delete again
        delete_response2 = client.delete(f"/movies/{movie_id}")
        assert delete_response2.status_code == 404

    def test_delete_movies_negative_id_returns_404(self):
        """Test that DELETE /movies/{id} with negative ID returns 404."""
        client = TestClient(app=None)  # Will be replaced with actual app
        
        response = client.delete("/movies/-1")
        
        assert response.status_code == 404
        assert "detail" in response.json()

    def test_delete_movies_zero_id_returns_404(self):
        """Test that DELETE /movies/{id} with zero ID returns 404."""
        client = TestClient(app=None)  # Will be replaced with actual app
        
        response = client.delete("/movies/0")
        
        assert response.status_code == 404
        assert "detail" in response.json()

    @pytest.mark.asyncio
    async def test_delete_movies_async_client(self):
        """Test DELETE /movies/{id} with async client for performance validation."""
        async with AsyncClient(app=None, base_url="http://test") as client:
            # First create a movie
            movie_data = {
                "title": "The Dark Knight",
                "year": 2008,
                "genre": "Action"
            }
            create_response = await client.post("/movies", json=movie_data)
            assert create_response.status_code == 201
            movie_id = create_response.json()["id"]
            
            # Delete the movie
            response = await client.delete(f"/movies/{movie_id}")
            
            assert response.status_code == 204
            assert response.content == b""
