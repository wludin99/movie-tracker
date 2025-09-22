import React from 'react'
import { render, screen, waitFor, fireEvent } from '@testing-library/react'
import '@testing-library/jest-dom'
import MovieList from '../../src/components/MovieList'

// Mock fetch
global.fetch = jest.fn()

const mockMovies = [
  {
    id: 1,
    title: 'The Matrix',
    year: 1999,
    genre: 'Action',
    watched_status: false,
    created_at: '2025-01-27T10:00:00Z',
    updated_at: '2025-01-27T10:00:00Z'
  },
  {
    id: 2,
    title: 'Inception',
    year: 2010,
    genre: 'Sci-Fi',
    watched_status: true,
    created_at: '2025-01-27T10:00:00Z',
    updated_at: '2025-01-27T10:00:00Z'
  }
]

describe('MovieList Component', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('renders loading state initially', () => {
    ;(fetch as jest.Mock).mockImplementation(() => new Promise(() => {})) // Never resolves
    
    render(<MovieList />)
    
    expect(screen.getByText('Loading movies...')).toBeInTheDocument()
  })

  it('renders movies successfully', async () => {
    ;(fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockMovies
    })

    render(<MovieList />)

    await waitFor(() => {
      expect(screen.getByText('2 movies')).toBeInTheDocument()
    })

    expect(screen.getByText('The Matrix')).toBeInTheDocument()
    expect(screen.getByText('Inception')).toBeInTheDocument()
    expect(screen.getByText('Year: 1999')).toBeInTheDocument()
    expect(screen.getByText('Year: 2010')).toBeInTheDocument()
    expect(screen.getByText('Genre: Action')).toBeInTheDocument()
    expect(screen.getByText('Genre: Sci-Fi')).toBeInTheDocument()
  })

  it('renders single movie with correct pluralization', async () => {
    const singleMovie = [mockMovies[0]]
    ;(fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => singleMovie
    })

    render(<MovieList />)

    await waitFor(() => {
      expect(screen.getByText('1 movie')).toBeInTheDocument()
    })
  })

  it('displays watched status correctly', async () => {
    ;(fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockMovies
    })

    render(<MovieList />)

    await waitFor(() => {
      expect(screen.getByText('Not Watched')).toBeInTheDocument()
      expect(screen.getByText('Watched')).toBeInTheDocument()
    })

    // Check that watched status has correct styling
    const watchedStatus = screen.getByText('Watched')
    expect(watchedStatus).toHaveClass('bg-green-100', 'text-green-800')

    const notWatchedStatus = screen.getByText('Not Watched')
    expect(notWatchedStatus).toHaveClass('bg-yellow-100', 'text-yellow-800')
  })

  it('renders empty state when no movies', async () => {
    ;(fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => []
    })

    render(<MovieList />)

    await waitFor(() => {
      expect(screen.getByText('No movies found')).toBeInTheDocument()
      expect(screen.getByText('Add your first movie to get started!')).toBeInTheDocument()
    })
  })

  it('handles fetch error', async () => {
    ;(fetch as jest.Mock).mockRejectedValueOnce(new Error('Network error'))

    render(<MovieList />)

    await waitFor(() => {
      expect(screen.getByText('Error loading movies')).toBeInTheDocument()
      expect(screen.getByText('Please try again later.')).toBeInTheDocument()
      expect(screen.getByText('Retry')).toBeInTheDocument()
    })
  })

  it('handles non-ok response', async () => {
    ;(fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      status: 500
    })

    render(<MovieList />)

    await waitFor(() => {
      expect(screen.getByText('Error loading movies')).toBeInTheDocument()
      expect(screen.getByText('Retry')).toBeInTheDocument()
    })
  })

  it('retry button refetches movies', async () => {
    // First call fails
    ;(fetch as jest.Mock).mockRejectedValueOnce(new Error('Network error'))

    render(<MovieList />)

    await waitFor(() => {
      expect(screen.getByText('Error loading movies')).toBeInTheDocument()
    })

    // Second call succeeds
    ;(fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockMovies
    })

    fireEvent.click(screen.getByText('Retry'))

    await waitFor(() => {
      expect(screen.getByText('The Matrix')).toBeInTheDocument()
    })

    expect(fetch).toHaveBeenCalledTimes(2)
  })

  it('refresh button refetches movies', async () => {
    ;(fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockMovies
    })

    render(<MovieList />)

    await waitFor(() => {
      expect(screen.getByText('The Matrix')).toBeInTheDocument()
    })

    // Second call with different data
    const updatedMovies = [...mockMovies, {
      id: 3,
      title: 'The Dark Knight',
      year: 2008,
      genre: 'Action',
      watched_status: false,
      created_at: '2025-01-27T10:00:00Z',
      updated_at: '2025-01-27T10:00:00Z'
    }]

    ;(fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => updatedMovies
    })

    fireEvent.click(screen.getByText('Refresh'))

    await waitFor(() => {
      expect(screen.getByText('3 movies')).toBeInTheDocument()
      expect(screen.getByText('The Dark Knight')).toBeInTheDocument()
    })

    expect(fetch).toHaveBeenCalledTimes(2)
  })

  it('fetches movies with genre filter when genre prop provided', async () => {
    ;(fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => [mockMovies[0]] // Only Action movie
    })

    render(<MovieList genre="Action" />)

    await waitFor(() => {
      expect(screen.getByText('The Matrix')).toBeInTheDocument()
    })

    expect(fetch).toHaveBeenCalledWith('http://localhost:8000/movies?genre=Action')
  })

  it('fetches all movies when no genre prop provided', async () => {
    ;(fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockMovies
    })

    render(<MovieList />)

    await waitFor(() => {
      expect(screen.getByText('The Matrix')).toBeInTheDocument()
    })

    expect(fetch).toHaveBeenCalledWith('http://localhost:8000/movies')
  })

  it('refetches when genre prop changes', async () => {
    const { rerender } = render(<MovieList genre="Action" />)

    ;(fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => [mockMovies[0]]
    })

    await waitFor(() => {
      expect(screen.getByText('The Matrix')).toBeInTheDocument()
    })

    // Change genre prop
    ;(fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => [mockMovies[1]]
    })

    rerender(<MovieList genre="Sci-Fi" />)

    await waitFor(() => {
      expect(screen.getByText('Inception')).toBeInTheDocument()
    })

    expect(fetch).toHaveBeenCalledTimes(2)
    expect(fetch).toHaveBeenNthCalledWith(1, 'http://localhost:8000/movies?genre=Action')
    expect(fetch).toHaveBeenNthCalledWith(2, 'http://localhost:8000/movies?genre=Sci-Fi')
  })

  it('displays movies in responsive grid layout', async () => {
    ;(fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockMovies
    })

    render(<MovieList />)

    await waitFor(() => {
      expect(screen.getByText('The Matrix')).toBeInTheDocument()
    })

    // Check that the grid container has the correct classes
    const gridContainer = screen.getByText('The Matrix').closest('.grid')
    expect(gridContainer).toHaveClass('grid-cols-1', 'md:grid-cols-2', 'lg:grid-cols-3')
  })

  it('displays movie cards with correct styling', async () => {
    ;(fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockMovies
    })

    render(<MovieList />)

    await waitFor(() => {
      expect(screen.getByText('The Matrix')).toBeInTheDocument()
    })

    // Check that movie cards have the correct styling
    const movieCard = screen.getByText('The Matrix').closest('.bg-white')
    expect(movieCard).toHaveClass('shadow', 'rounded-lg', 'p-6', 'border', 'border-gray-200')
  })
})
