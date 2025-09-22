import React, { useState, useEffect } from 'react'
import { Movie } from '../types/movie'

interface MovieListProps {
  genre?: string
}

const MovieList: React.FC<MovieListProps> = ({ genre }) => {
  const [movies, setMovies] = useState<Movie[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchMovies()
  }, [genre])

  const fetchMovies = async () => {
    try {
      setLoading(true)
      setError(null)
      
      const url = genre 
        ? `http://localhost:8000/movies?genre=${encodeURIComponent(genre)}`
        : 'http://localhost:8000/movies'
      
      const response = await fetch(url)
      
      if (!response.ok) {
        throw new Error('Failed to fetch movies')
      }
      
      const data = await response.json()
      setMovies(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  const handleRefresh = () => {
    fetchMovies()
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center p-8">
        <div className="text-lg text-gray-600">Loading movies...</div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-center p-8">
        <div className="text-red-600 text-lg mb-2">Error loading movies</div>
        <div className="text-gray-600 mb-4">Please try again later.</div>
        <button
          onClick={handleRefresh}
          className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded"
        >
          Retry
        </button>
      </div>
    )
  }

  if (movies.length === 0) {
    return (
      <div className="text-center p-8">
        <div className="text-gray-600 text-lg mb-2">No movies found</div>
        <div className="text-gray-500">Add your first movie to get started!</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header with count and refresh button */}
      <div className="flex justify-between items-center">
        <div className="text-lg font-semibold text-gray-800">
          {movies.length} {movies.length === 1 ? 'movie' : 'movies'}
        </div>
        <button
          onClick={handleRefresh}
          className="bg-gray-500 hover:bg-gray-600 text-white px-3 py-1 rounded text-sm"
        >
          Refresh
        </button>
      </div>

      {/* Movies grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {movies.map((movie) => (
          <div
            key={movie.id}
            className="bg-white shadow rounded-lg p-6 border border-gray-200"
          >
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              {movie.title}
            </h3>
            <div className="space-y-1 text-sm text-gray-600">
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
          </div>
        ))}
      </div>
    </div>
  )
}

export default MovieList
