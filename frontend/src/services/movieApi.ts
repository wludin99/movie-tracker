// Movie API service for communicating with the backend
import { Movie, MovieCreate, MovieUpdate } from '../types/movie';

const API_BASE_URL = 'http://localhost:8000';

class MovieApiService {
  private baseUrl: string;

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    
    const defaultOptions: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
      },
    };

    const response = await fetch(url, { ...defaultOptions, ...options });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(
        errorData.detail || `HTTP error! status: ${response.status}`
      );
    }

    // Handle 204 No Content responses (like DELETE)
    if (response.status === 204) {
      return {} as T;
    }

    return response.json();
  }

  async getMovies(genre?: string): Promise<Movie[]> {
    const endpoint = genre ? `/movies/?genre=${encodeURIComponent(genre)}` : '/movies/';
    return this.request<Movie[]>(endpoint);
  }

  async getMovie(id: number): Promise<Movie> {
    return this.request<Movie>(`/movies/${id}`);
  }

  async createMovie(movie: MovieCreate): Promise<Movie> {
    return this.request<Movie>('/movies/', {
      method: 'POST',
      body: JSON.stringify(movie),
    });
  }

  async updateMovie(id: number, movie: MovieUpdate): Promise<Movie> {
    return this.request<Movie>(`/movies/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(movie),
    });
  }

  async deleteMovie(id: number): Promise<void> {
    await this.request<void>(`/movies/${id}`, {
      method: 'DELETE',
    });
  }

  async getGenres(): Promise<string[]> {
    return this.request<string[]>('/movies/genres');
  }

  async markAsWatched(id: number): Promise<Movie> {
    return this.updateMovie(id, { watched_status: true });
  }

  async markAsUnwatched(id: number): Promise<Movie> {
    return this.updateMovie(id, { watched_status: false });
  }
}

// Export a singleton instance
export const movieApi = new MovieApiService();

// Export the class for testing
export { MovieApiService };
