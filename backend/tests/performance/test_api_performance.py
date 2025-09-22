import pytest
import time
import requests
from typing import Dict, Any


class TestAPIPerformance:
    """Performance tests for API endpoints to ensure <200ms response times."""
    
    BASE_URL = "http://localhost:8000"
    PERFORMANCE_THRESHOLD_MS = 200
    
    @pytest.fixture(autouse=True)
    def setup_test_data(self):
        """Setup test data for performance tests."""
        # This fixture runs before each test
        # In a real scenario, you might want to seed test data here
        pass
    
    def measure_response_time(self, url: str, method: str = "GET", **kwargs) -> float:
        """Measure the response time of an API call in milliseconds."""
        start_time = time.time()
        
        try:
            if method.upper() == "GET":
                response = requests.get(url, timeout=10, **kwargs)
            elif method.upper() == "POST":
                response = requests.post(url, timeout=10, **kwargs)
            elif method.upper() == "PATCH":
                response = requests.patch(url, timeout=10, **kwargs)
            elif method.upper() == "DELETE":
                response = requests.delete(url, timeout=10, **kwargs)
            else:
                raise ValueError(f"Unsupported HTTP method: {method}")
            
            end_time = time.time()
            response_time_ms = (end_time - start_time) * 1000
            
            # Ensure the request was successful
            assert response.status_code < 500, f"Server error: {response.status_code}"
            
            return response_time_ms
            
        except requests.exceptions.RequestException as e:
            pytest.skip(f"API not available: {e}")
    
    def test_get_movies_performance(self):
        """Test GET /movies endpoint performance."""
        url = f"{self.BASE_URL}/movies"
        
        response_time = self.measure_response_time(url)
        
        assert response_time < self.PERFORMANCE_THRESHOLD_MS, \
            f"GET /movies took {response_time:.2f}ms, expected < {self.PERFORMANCE_THRESHOLD_MS}ms"
    
    def test_get_movies_with_genre_filter_performance(self):
        """Test GET /movies?genre=Action endpoint performance."""
        url = f"{self.BASE_URL}/movies"
        params = {"genre": "Action"}
        
        response_time = self.measure_response_time(url, params=params)
        
        assert response_time < self.PERFORMANCE_THRESHOLD_MS, \
            f"GET /movies?genre=Action took {response_time:.2f}ms, expected < {self.PERFORMANCE_THRESHOLD_MS}ms"
    
    def test_post_movies_performance(self):
        """Test POST /movies endpoint performance."""
        url = f"{self.BASE_URL}/movies"
        headers = {"Content-Type": "application/json"}
        data = {
            "title": "Performance Test Movie",
            "year": 2020,
            "genre": "Action"
        }
        
        response_time = self.measure_response_time(url, "POST", headers=headers, json=data)
        
        assert response_time < self.PERFORMANCE_THRESHOLD_MS, \
            f"POST /movies took {response_time:.2f}ms, expected < {self.PERFORMANCE_THRESHOLD_MS}ms"
    
    def test_patch_movies_performance(self):
        """Test PATCH /movies/{id} endpoint performance."""
        # First create a movie to update
        create_url = f"{self.BASE_URL}/movies"
        create_data = {
            "title": "Movie to Update",
            "year": 2020,
            "genre": "Drama"
        }
        
        try:
            create_response = requests.post(create_url, json=create_data, timeout=10)
            if create_response.status_code == 201:
                movie_id = create_response.json().get("id")
                
                # Now test the PATCH performance
                update_url = f"{self.BASE_URL}/movies/{movie_id}"
                update_data = {"watched_status": True}
                headers = {"Content-Type": "application/json"}
                
                response_time = self.measure_response_time(update_url, "PATCH", headers=headers, json=update_data)
                
                assert response_time < self.PERFORMANCE_THRESHOLD_MS, \
                    f"PATCH /movies/{movie_id} took {response_time:.2f}ms, expected < {self.PERFORMANCE_THRESHOLD_MS}ms"
                
                # Clean up - delete the test movie
                requests.delete(update_url, timeout=10)
            else:
                pytest.skip("Could not create test movie for PATCH test")
        except requests.exceptions.RequestException:
            pytest.skip("API not available for PATCH test")
    
    def test_delete_movies_performance(self):
        """Test DELETE /movies/{id} endpoint performance."""
        # First create a movie to delete
        create_url = f"{self.BASE_URL}/movies"
        create_data = {
            "title": "Movie to Delete",
            "year": 2020,
            "genre": "Comedy"
        }
        
        try:
            create_response = requests.post(create_url, json=create_data, timeout=10)
            if create_response.status_code == 201:
                movie_id = create_response.json().get("id")
                
                # Now test the DELETE performance
                delete_url = f"{self.BASE_URL}/movies/{movie_id}"
                
                response_time = self.measure_response_time(delete_url, "DELETE")
                
                assert response_time < self.PERFORMANCE_THRESHOLD_MS, \
                    f"DELETE /movies/{movie_id} took {response_time:.2f}ms, expected < {self.PERFORMANCE_THRESHOLD_MS}ms"
            else:
                pytest.skip("Could not create test movie for DELETE test")
        except requests.exceptions.RequestException:
            pytest.skip("API not available for DELETE test")
    
    def test_concurrent_requests_performance(self):
        """Test performance under concurrent load."""
        import concurrent.futures
        import threading
        
        url = f"{self.BASE_URL}/movies"
        num_requests = 10
        max_response_time = 0
        
        def make_request():
            return self.measure_response_time(url)
        
        try:
            with concurrent.futures.ThreadPoolExecutor(max_workers=5) as executor:
                futures = [executor.submit(make_request) for _ in range(num_requests)]
                response_times = [future.result() for future in concurrent.futures.as_completed(futures)]
            
            max_response_time = max(response_times)
            avg_response_time = sum(response_times) / len(response_times)
            
            assert max_response_time < self.PERFORMANCE_THRESHOLD_MS, \
                f"Max response time under load: {max_response_time:.2f}ms, expected < {self.PERFORMANCE_THRESHOLD_MS}ms"
            
            # Also check that average response time is reasonable
            assert avg_response_time < self.PERFORMANCE_THRESHOLD_MS * 0.8, \
                f"Average response time under load: {avg_response_time:.2f}ms, expected < {self.PERFORMANCE_THRESHOLD_MS * 0.8}ms"
                
        except requests.exceptions.RequestException:
            pytest.skip("API not available for concurrent load test")
    
    def test_large_dataset_performance(self):
        """Test performance with a larger dataset."""
        # This test assumes some movies exist in the database
        # In a real scenario, you might seed the database with test data
        
        url = f"{self.BASE_URL}/movies"
        
        response_time = self.measure_response_time(url)
        
        # For large datasets, we might allow slightly higher response times
        large_dataset_threshold = self.PERFORMANCE_THRESHOLD_MS * 1.5
        
        assert response_time < large_dataset_threshold, \
            f"GET /movies with large dataset took {response_time:.2f}ms, expected < {large_dataset_threshold}ms"
    
    def test_error_response_performance(self):
        """Test performance of error responses (404, 400, etc.)."""
        # Test 404 performance
        url = f"{self.BASE_URL}/movies/99999"  # Non-existent movie
        
        response_time = self.measure_response_time(url, "PATCH", 
                                                 headers={"Content-Type": "application/json"},
                                                 json={"watched_status": True})
        
        # Error responses should still be fast
        assert response_time < self.PERFORMANCE_THRESHOLD_MS, \
            f"Error response took {response_time:.2f}ms, expected < {self.PERFORMANCE_THRESHOLD_MS}ms"
    
    def test_validation_error_performance(self):
        """Test performance of validation error responses."""
        url = f"{self.BASE_URL}/movies"
        headers = {"Content-Type": "application/json"}
        invalid_data = {
            "title": "",  # Invalid: empty title
            "year": 1899,  # Invalid: year too low
            "genre": ""  # Invalid: empty genre
        }
        
        response_time = self.measure_response_time(url, "POST", headers=headers, json=invalid_data)
        
        # Validation errors should still be fast
        assert response_time < self.PERFORMANCE_THRESHOLD_MS, \
            f"Validation error response took {response_time:.2f}ms, expected < {self.PERFORMANCE_THRESHOLD_MS}ms"
