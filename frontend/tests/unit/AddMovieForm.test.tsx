import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import '@testing-library/jest-dom'
import AddMovieForm from '../../src/components/AddMovieForm'

// Mock fetch
global.fetch = jest.fn()

const mockOnMovieAdded = jest.fn()

describe('AddMovieForm Component', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('renders form fields correctly', () => {
    render(<AddMovieForm />)

    expect(screen.getByText('Add New Movie')).toBeInTheDocument()
    expect(screen.getByLabelText('Title *')).toBeInTheDocument()
    expect(screen.getByLabelText('Year *')).toBeInTheDocument()
    expect(screen.getByLabelText('Genre *')).toBeInTheDocument()
    expect(screen.getByText('Add Movie')).toBeInTheDocument()
  })

  it('renders all genre options', () => {
    render(<AddMovieForm />)

    const genreSelect = screen.getByLabelText('Genre *')
    expect(genreSelect).toBeInTheDocument()

    // Check that all expected genres are present
    const expectedGenres = [
      'Select a genre',
      'Action',
      'Comedy',
      'Drama',
      'Horror',
      'Sci-Fi',
      'Thriller',
      'Romance',
      'Crime',
      'Adventure',
      'Fantasy',
      'Animation',
      'Documentary',
      'Other'
    ]

    expectedGenres.forEach(genre => {
      expect(screen.getByText(genre)).toBeInTheDocument()
    })
  })

  it('updates form fields when user types', () => {
    render(<AddMovieForm />)

    const titleInput = screen.getByLabelText('Title *')
    const yearInput = screen.getByLabelText('Year *')
    const genreSelect = screen.getByLabelText('Genre *')

    fireEvent.change(titleInput, { target: { value: 'The Matrix' } })
    fireEvent.change(yearInput, { target: { value: '1999' } })
    fireEvent.change(genreSelect, { target: { value: 'Action' } })

    expect(titleInput).toHaveValue('The Matrix')
    expect(yearInput).toHaveValue(1999)
    expect(genreSelect).toHaveValue('Action')
  })

  it('shows validation error for empty title', async () => {
    render(<AddMovieForm />)

    const submitButton = screen.getByText('Add Movie')
    fireEvent.click(submitButton)

    await waitFor(() => {
      expect(screen.getByText('Title is required')).toBeInTheDocument()
    })
  })

  it('shows validation error for empty year', async () => {
    render(<AddMovieForm />)

    const titleInput = screen.getByLabelText('Title *')
    const submitButton = screen.getByText('Add Movie')

    fireEvent.change(titleInput, { target: { value: 'The Matrix' } })
    fireEvent.click(submitButton)

    await waitFor(() => {
      expect(screen.getByText('Year is required')).toBeInTheDocument()
    })
  })

  it('shows validation error for empty genre', async () => {
    render(<AddMovieForm />)

    const titleInput = screen.getByLabelText('Title *')
    const yearInput = screen.getByLabelText('Year *')
    const submitButton = screen.getByText('Add Movie')

    fireEvent.change(titleInput, { target: { value: 'The Matrix' } })
    fireEvent.change(yearInput, { target: { value: '1999' } })
    fireEvent.click(submitButton)

    await waitFor(() => {
      expect(screen.getByText('Genre is required')).toBeInTheDocument()
    })
  })

  it('shows validation error for year below 1900', async () => {
    render(<AddMovieForm />)

    const titleInput = screen.getByLabelText('Title *')
    const yearInput = screen.getByLabelText('Year *')
    const genreSelect = screen.getByLabelText('Genre *')
    const submitButton = screen.getByText('Add Movie')

    fireEvent.change(titleInput, { target: { value: 'The Matrix' } })
    fireEvent.change(yearInput, { target: { value: '1899' } })
    fireEvent.change(genreSelect, { target: { value: 'Action' } })
    fireEvent.click(submitButton)

    await waitFor(() => {
      expect(screen.getByText('Year must be between 1900 and 2025')).toBeInTheDocument()
    })
  })

  it('shows validation error for year above 2025', async () => {
    render(<AddMovieForm />)

    const titleInput = screen.getByLabelText('Title *')
    const yearInput = screen.getByLabelText('Year *')
    const genreSelect = screen.getByLabelText('Genre *')
    const submitButton = screen.getByText('Add Movie')

    fireEvent.change(titleInput, { target: { value: 'The Matrix' } })
    fireEvent.change(yearInput, { target: { value: '2026' } })
    fireEvent.change(genreSelect, { target: { value: 'Action' } })
    fireEvent.click(submitButton)

    await waitFor(() => {
      expect(screen.getByText('Year must be between 1900 and 2025')).toBeInTheDocument()
    })
  })

  it('shows validation error for non-numeric year', async () => {
    render(<AddMovieForm />)

    const titleInput = screen.getByLabelText('Title *')
    const yearInput = screen.getByLabelText('Year *')
    const genreSelect = screen.getByLabelText('Genre *')
    const submitButton = screen.getByText('Add Movie')

    fireEvent.change(titleInput, { target: { value: 'The Matrix' } })
    fireEvent.change(yearInput, { target: { value: 'abc' } })
    fireEvent.change(genreSelect, { target: { value: 'Action' } })
    fireEvent.click(submitButton)

    await waitFor(() => {
      expect(screen.getByText('Year must be between 1900 and 2025')).toBeInTheDocument()
    })
  })

  it('submits form successfully', async () => {
    const mockResponse = {
      id: 1,
      title: 'The Matrix',
      year: 1999,
      genre: 'Action',
      watched_status: false,
      created_at: '2025-01-27T10:00:00Z',
      updated_at: '2025-01-27T10:00:00Z'
    }

    ;(fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockResponse
    })

    render(<AddMovieForm onMovieAdded={mockOnMovieAdded} />)

    const titleInput = screen.getByLabelText('Title *')
    const yearInput = screen.getByLabelText('Year *')
    const genreSelect = screen.getByLabelText('Genre *')
    const submitButton = screen.getByText('Add Movie')

    fireEvent.change(titleInput, { target: { value: 'The Matrix' } })
    fireEvent.change(yearInput, { target: { value: '1999' } })
    fireEvent.change(genreSelect, { target: { value: 'Action' } })
    fireEvent.click(submitButton)

    await waitFor(() => {
      expect(screen.getByText('Movie "The Matrix" added successfully!')).toBeInTheDocument()
    })

    expect(fetch).toHaveBeenCalledWith('http://localhost:8000/movies', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        title: 'The Matrix',
        year: 1999,
        genre: 'Action'
      })
    })

    expect(mockOnMovieAdded).toHaveBeenCalledTimes(1)
  })

  it('resets form after successful submission', async () => {
    const mockResponse = {
      id: 1,
      title: 'The Matrix',
      year: 1999,
      genre: 'Action',
      watched_status: false,
      created_at: '2025-01-27T10:00:00Z',
      updated_at: '2025-01-27T10:00:00Z'
    }

    ;(fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockResponse
    })

    render(<AddMovieForm />)

    const titleInput = screen.getByLabelText('Title *')
    const yearInput = screen.getByLabelText('Year *')
    const genreSelect = screen.getByLabelText('Genre *')
    const submitButton = screen.getByText('Add Movie')

    fireEvent.change(titleInput, { target: { value: 'The Matrix' } })
    fireEvent.change(yearInput, { target: { value: '1999' } })
    fireEvent.change(genreSelect, { target: { value: 'Action' } })
    fireEvent.click(submitButton)

    await waitFor(() => {
      expect(screen.getByText('Movie "The Matrix" added successfully!')).toBeInTheDocument()
    })

    // Check that form is reset
    expect(titleInput).toHaveValue('')
    expect(yearInput).toHaveValue('')
    expect(genreSelect).toHaveValue('')
  })

  it('trims whitespace from title and genre', async () => {
    const mockResponse = {
      id: 1,
      title: 'The Matrix',
      year: 1999,
      genre: 'Action',
      watched_status: false,
      created_at: '2025-01-27T10:00:00Z',
      updated_at: '2025-01-27T10:00:00Z'
    }

    ;(fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockResponse
    })

    render(<AddMovieForm />)

    const titleInput = screen.getByLabelText('Title *')
    const yearInput = screen.getByLabelText('Year *')
    const genreSelect = screen.getByLabelText('Genre *')
    const submitButton = screen.getByText('Add Movie')

    fireEvent.change(titleInput, { target: { value: '  The Matrix  ' } })
    fireEvent.change(yearInput, { target: { value: '1999' } })
    fireEvent.change(genreSelect, { target: { value: 'Action' } })
    fireEvent.click(submitButton)

    await waitFor(() => {
      expect(screen.getByText('Movie "The Matrix" added successfully!')).toBeInTheDocument()
    })

    expect(fetch).toHaveBeenCalledWith('http://localhost:8000/movies', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        title: 'The Matrix', // Should be trimmed
        year: 1999,
        genre: 'Action'
      })
    })
  })

  it('handles server error response', async () => {
    ;(fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      status: 400,
      json: async () => ({ detail: 'Movie with this title already exists' })
    })

    render(<AddMovieForm />)

    const titleInput = screen.getByLabelText('Title *')
    const yearInput = screen.getByLabelText('Year *')
    const genreSelect = screen.getByLabelText('Genre *')
    const submitButton = screen.getByText('Add Movie')

    fireEvent.change(titleInput, { target: { value: 'The Matrix' } })
    fireEvent.change(yearInput, { target: { value: '1999' } })
    fireEvent.change(genreSelect, { target: { value: 'Action' } })
    fireEvent.click(submitButton)

    await waitFor(() => {
      expect(screen.getByText('Movie with this title already exists')).toBeInTheDocument()
    })
  })

  it('handles network error', async () => {
    ;(fetch as jest.Mock).mockRejectedValueOnce(new Error('Network error'))

    render(<AddMovieForm />)

    const titleInput = screen.getByLabelText('Title *')
    const yearInput = screen.getByLabelText('Year *')
    const genreSelect = screen.getByLabelText('Genre *')
    const submitButton = screen.getByText('Add Movie')

    fireEvent.change(titleInput, { target: { value: 'The Matrix' } })
    fireEvent.change(yearInput, { target: { value: '1999' } })
    fireEvent.change(genreSelect, { target: { value: 'Action' } })
    fireEvent.click(submitButton)

    await waitFor(() => {
      expect(screen.getByText('Network error')).toBeInTheDocument()
    })
  })

  it('shows loading state during submission', async () => {
    ;(fetch as jest.Mock).mockImplementation(() => new Promise(() => {})) // Never resolves

    render(<AddMovieForm />)

    const titleInput = screen.getByLabelText('Title *')
    const yearInput = screen.getByLabelText('Year *')
    const genreSelect = screen.getByLabelText('Genre *')
    const submitButton = screen.getByText('Add Movie')

    fireEvent.change(titleInput, { target: { value: 'The Matrix' } })
    fireEvent.change(yearInput, { target: { value: '1999' } })
    fireEvent.change(genreSelect, { target: { value: 'Action' } })
    fireEvent.click(submitButton)

    await waitFor(() => {
      expect(screen.getByText('Adding Movie...')).toBeInTheDocument()
    })

    // Check that inputs are disabled during loading
    expect(titleInput).toBeDisabled()
    expect(yearInput).toBeDisabled()
    expect(genreSelect).toBeDisabled()
    expect(submitButton).toBeDisabled()
  })

  it('clears error message when user starts typing again', async () => {
    render(<AddMovieForm />)

    const titleInput = screen.getByLabelText('Title *')
    const submitButton = screen.getByText('Add Movie')

    // Trigger validation error
    fireEvent.click(submitButton)

    await waitFor(() => {
      expect(screen.getByText('Title is required')).toBeInTheDocument()
    })

    // Start typing to clear error
    fireEvent.change(titleInput, { target: { value: 'The Matrix' } })

    await waitFor(() => {
      expect(screen.queryByText('Title is required')).not.toBeInTheDocument()
    })
  })

  it('does not call onMovieAdded when not provided', async () => {
    const mockResponse = {
      id: 1,
      title: 'The Matrix',
      year: 1999,
      genre: 'Action',
      watched_status: false,
      created_at: '2025-01-27T10:00:00Z',
      updated_at: '2025-01-27T10:00:00Z'
    }

    ;(fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockResponse
    })

    render(<AddMovieForm />) // No onMovieAdded prop

    const titleInput = screen.getByLabelText('Title *')
    const yearInput = screen.getByLabelText('Year *')
    const genreSelect = screen.getByLabelText('Genre *')
    const submitButton = screen.getByText('Add Movie')

    fireEvent.change(titleInput, { target: { value: 'The Matrix' } })
    fireEvent.change(yearInput, { target: { value: '1999' } })
    fireEvent.change(genreSelect, { target: { value: 'Action' } })
    fireEvent.click(submitButton)

    await waitFor(() => {
      expect(screen.getByText('Movie "The Matrix" added successfully!')).toBeInTheDocument()
    })

    // Should not throw error even without onMovieAdded callback
    expect(mockOnMovieAdded).not.toHaveBeenCalled()
  })
})
