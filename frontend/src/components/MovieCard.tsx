import React, { useState } from 'react'

interface Movie {
  id: number
  title: string
  year: number
  genre: string
  watched_status: boolean
  created_at: string
  updated_at: string
}

interface MovieCardProps {
  movie: Movie
  onMovieUpdated?: () => void
  onMovieDeleted?: () => void
}

const MovieCard: React.FC<MovieCardProps> = ({ movie, onMovieUpdated, onMovieDeleted }) => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)

  const handleToggleWatched = async () => {
    try {
      setLoading(true)
      setError(null)

      const response = await fetch(`http://localhost:8000/movies/${movie.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          watched_status: !movie.watched_status
        })
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.detail || 'Failed to update movie')
      }

      if (onMovieUpdated) {
        onMovieUpdated()
      }

    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    try {
      setLoading(true)
      setError(null)

      const response = await fetch(`http://localhost:8000/movies/${movie.id}`, {
        method: 'DELETE'
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.detail || 'Failed to delete movie')
      }

      if (onMovieDeleted) {
        onMovieDeleted()
      }

    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
      setShowDeleteDialog(false)
    }
  }

  const confirmDelete = () => {
    setShowDeleteDialog(true)
  }

  const cancelDelete = () => {
    setShowDeleteDialog(false)
  }

  return (
    <div className="bg-white shadow rounded-lg p-6 border border-gray-200 relative">
      {/* Error message */}
      {error && (
        <div className="text-red-600 text-sm bg-red-50 p-2 rounded mb-3">
          {error}
        </div>
      )}

      {/* Movie info */}
      <div className="mb-4">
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

      {/* Action buttons */}
      <div className="flex space-x-2">
        <button
          onClick={handleToggleWatched}
          disabled={loading}
          className={`flex-1 px-3 py-2 rounded text-sm font-medium transition-colors ${
            movie.watched_status
              ? 'bg-yellow-500 hover:bg-yellow-600 text-white'
              : 'bg-green-500 hover:bg-green-600 text-white'
          } disabled:opacity-50`}
        >
          {loading ? 'Updating...' : movie.watched_status ? 'Mark as Unwatched' : 'Mark as Watched'}
        </button>
        
        <button
          onClick={confirmDelete}
          disabled={loading}
          className="bg-red-500 hover:bg-red-600 text-white px-3 py-2 rounded text-sm font-medium transition-colors disabled:opacity-50"
        >
          Delete
        </button>
      </div>

      {/* Delete confirmation dialog */}
      {showDeleteDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Delete Movie</h3>
            <p className="text-gray-600 mb-4">
              Are you sure you want to delete "{movie.title}"? This action cannot be undone.
            </p>
            <div className="flex space-x-3">
              <button
                onClick={handleDelete}
                disabled={loading}
                className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded font-medium transition-colors disabled:opacity-50"
              >
                {loading ? 'Deleting...' : 'Confirm'}
              </button>
              <button
                onClick={cancelDelete}
                disabled={loading}
                className="bg-gray-300 hover:bg-gray-400 text-gray-700 px-4 py-2 rounded font-medium transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default MovieCard
