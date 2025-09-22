import React, { useState, useEffect } from 'react';
import MovieList from './components/MovieList';
import AddMovieForm from './components/AddMovieForm';
import GenreFilter from './components/GenreFilter';
import { movieApi } from './services/movieApi';
import { Movie } from './types/movie';
import './index.css';

function App() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [filteredMovies, setFilteredMovies] = useState<Movie[]>([]);
  const [selectedGenre, setSelectedGenre] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch movies on component mount
  useEffect(() => {
    fetchMovies();
  }, []);

  // Filter movies when genre selection changes
  useEffect(() => {
    if (selectedGenre === '') {
      setFilteredMovies(movies);
    } else {
      setFilteredMovies(movies.filter(movie => movie.genre === selectedGenre));
    }
  }, [movies, selectedGenre]);

  const fetchMovies = async () => {
    try {
      setLoading(true);
      setError(null);
      const fetchedMovies = await movieApi.getMovies();
      setMovies(fetchedMovies);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch movies');
      console.error('Error fetching movies:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddMovie = async (movieData: { title: string; year: number; genre: string }) => {
    try {
      setError(null);
      await movieApi.createMovie(movieData);
      await fetchMovies(); // Refresh the list
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add movie');
      console.error('Error adding movie:', err);
    }
  };

  const handleMarkAsWatched = async (id: number) => {
    try {
      setError(null);
      await movieApi.markAsWatched(id);
      await fetchMovies(); // Refresh the list
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to mark movie as watched');
      console.error('Error marking movie as watched:', err);
    }
  };

  const handleDeleteMovie = async (id: number) => {
    try {
      setError(null);
      await movieApi.deleteMovie(id);
      await fetchMovies(); // Refresh the list
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete movie');
      console.error('Error deleting movie:', err);
    }
  };

  const handleGenreChange = (genre: string) => {
    setSelectedGenre(genre);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading movies...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <header className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Movie Tracker</h1>
          <p className="text-gray-600">Track your favorite movies and mark them as watched</p>
        </header>

        {/* Error Display */}
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium">{error}</p>
              </div>
            </div>
          </div>
        )}

        {/* Add Movie Form */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">Add New Movie</h2>
          <AddMovieForm onAddMovie={handleAddMovie} />
        </div>

        {/* Genre Filter */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">Filter Movies</h2>
          <GenreFilter onGenreChange={handleGenreChange} />
        </div>

        {/* Movies List */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-semibold text-gray-900">
              Movies {selectedGenre && `(${selectedGenre})`}
            </h2>
            <span className="text-sm text-gray-500">
              {filteredMovies.length} movie{filteredMovies.length !== 1 ? 's' : ''}
            </span>
          </div>

          {filteredMovies.length === 0 ? (
            <div className="text-center py-12">
              <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 4V2a1 1 0 011-1h8a1 1 0 011 1v2m-9 0h10m-10 0a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V6a2 2 0 00-2-2M9 12l2 2 4-4" />
              </svg>
              <h3 className="mt-2 text-sm font-medium text-gray-900">No movies found</h3>
              <p className="mt-1 text-sm text-gray-500">
                {selectedGenre 
                  ? `No movies found in the ${selectedGenre} genre.`
                  : 'Get started by adding your first movie.'
                }
              </p>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredMovies.map((movie) => (
                <div key={movie.id} className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">{movie.title}</h3>
                  <div className="space-y-1 text-sm text-gray-600 mb-4">
                    <div>Year: {movie.year}</div>
                    <div>Genre: {movie.genre}</div>
                    <div className="flex items-center">
                      Status:
                      <span className={`ml-1 px-2 py-1 rounded text-xs ${
                        movie.watched_status 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {movie.watched_status ? 'Watched' : 'Not Watched'}
                      </span>
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    {!movie.watched_status && (
                      <button
                        onClick={() => handleMarkAsWatched(movie.id)}
                        className="flex-1 px-3 py-2 bg-green-500 hover:bg-green-600 text-white rounded text-sm font-medium transition-colors"
                      >
                        Mark as Watched
                      </button>
                    )}
                    <button
                      onClick={() => handleDeleteMovie(movie.id)}
                      className="px-3 py-2 bg-red-500 hover:bg-red-600 text-white rounded text-sm font-medium transition-colors"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
