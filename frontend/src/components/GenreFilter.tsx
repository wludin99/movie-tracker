import React, { useState, useEffect } from 'react'
import { movieApi } from '../services/movieApi'

interface GenreFilterProps {
  onGenreChange: (genre: string) => void
  selectedGenre?: string
}

const GenreFilter: React.FC<GenreFilterProps> = ({ onGenreChange, selectedGenre = '' }) => {
  const [genres, setGenres] = useState<string[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchGenres()
  }, [])

  const fetchGenres = async () => {
    try {
      setLoading(true)
      const data = await movieApi.getGenres()
      setGenres(data)
    } catch (err) {
      console.error('Error fetching genres:', err)
      // Fallback to common genres if API fails
      setGenres([
        'Action', 'Comedy', 'Drama', 'Horror', 'Sci-Fi', 'Thriller',
        'Romance', 'Crime', 'Adventure', 'Fantasy', 'Animation', 'Documentary'
      ])
    } finally {
      setLoading(false)
    }
  }

  const handleGenreChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const genre = e.target.value
    onGenreChange(genre)
  }

  if (loading) {
    return (
      <div className="flex items-center space-x-2">
        <label htmlFor="genre-filter" className="text-sm font-medium text-gray-700">
          Filter by Genre:
        </label>
        <select
          id="genre-filter"
          disabled
          className="border border-gray-300 rounded px-3 py-2 text-sm"
        >
          <option>Loading...</option>
        </select>
      </div>
    )
  }

  return (
    <div className="flex items-center space-x-2">
      <label htmlFor="genre-filter" className="text-sm font-medium text-gray-700">
        Filter by Genre:
      </label>
      <select
        id="genre-filter"
        value={selectedGenre}
        onChange={handleGenreChange}
        className="border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
      >
        <option value="">All Genres</option>
        {genres.map((genre) => (
          <option key={genre} value={genre}>
            {genre}
          </option>
        ))}
      </select>
    </div>
  )
}

export default GenreFilter
