/**
 * Integration test for genre filtering functionality.
 * 
 * This test validates the complete user journey of filtering movies by genre.
 * Tests MUST fail before implementation (TDD approach).
 */

import React from 'react'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { rest } from 'msw'
import { setupServer } from 'msw/node'
import GenreFilter from '../../src/components/GenreFilter'

// Mock API server
const server = setupServer(
  rest.get('http://localhost:8000/movies', (req, res, ctx) => {
    const genre = req.url.searchParams.get('genre')
    
    const allMovies = [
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
      },
      {
        id: 3,
        title: 'Pulp Fiction',
        year: 1994,
        genre: 'Crime',
        watched_status: false,
        created_at: '2025-01-27T10:00:00Z',
        updated_at: '2025-01-27T10:00:00Z'
      }
    ]
    
    const filteredMovies = genre 
      ? allMovies.filter(movie => movie.genre === genre)
      : allMovies
    
    return res(ctx.json({ movies: filteredMovies }))
  })
)

beforeAll(() => server.listen())
afterEach(() => server.resetHandlers())
afterAll(() => server.close())

describe('GenreFilter Integration Tests', () => {
  test('displays genre filter dropdown with all genres', async () => {
    // This test will fail until GenreFilter component is implemented
    render(<GenreFilter />)
    
    // Check for filter dropdown
    const filterSelect = screen.getByRole('combobox', { name: /filter by genre/i })
    expect(filterSelect).toBeInTheDocument()
    
    // Should have "All Genres" option
    expect(screen.getByText('All Genres')).toBeInTheDocument()
  })

  test('shows available genres in dropdown', async () => {
    render(<GenreFilter />)
    
    const filterSelect = screen.getByRole('combobox', { name: /filter by genre/i })
    
    // Open dropdown
    await userEvent.click(filterSelect)
    
    // Should show available genres
    await waitFor(() => {
      expect(screen.getByText('Action')).toBeInTheDocument()
      expect(screen.getByText('Sci-Fi')).toBeInTheDocument()
      expect(screen.getByText('Crime')).toBeInTheDocument()
    })
  })

  test('filters movies by selected genre', async () => {
    const user = userEvent.setup()
    render(<GenreFilter />)
    
    const filterSelect = screen.getByRole('combobox', { name: /filter by genre/i })
    
    // Select Action genre
    await user.selectOptions(filterSelect, 'Action')
    
    // Should trigger API call with genre filter
    await waitFor(() => {
      expect(screen.getByText('The Matrix')).toBeInTheDocument()
    })
    
    // Should not show other genres
    expect(screen.queryByText('Inception')).not.toBeInTheDocument()
    expect(screen.queryByText('Pulp Fiction')).not.toBeInTheDocument()
  })

  test('shows all movies when "All Genres" is selected', async () => {
    const user = userEvent.setup()
    render(<GenreFilter />)
    
    const filterSelect = screen.getByRole('combobox', { name: /filter by genre/i })
    
    // First filter by Action
    await user.selectOptions(filterSelect, 'Action')
    
    await waitFor(() => {
      expect(screen.getByText('The Matrix')).toBeInTheDocument()
    })
    
    // Then select "All Genres"
    await user.selectOptions(filterSelect, '')
    
    // Should show all movies
    await waitFor(() => {
      expect(screen.getByText('The Matrix')).toBeInTheDocument()
      expect(screen.getByText('Inception')).toBeInTheDocument()
      expect(screen.getByText('Pulp Fiction')).toBeInTheDocument()
    })
  })

  test('displays empty state when no movies match filter', async () => {
    const user = userEvent.setup()
    render(<GenreFilter />)
    
    const filterSelect = screen.getByRole('combobox', { name: /filter by genre/i })
    
    // Select a genre with no movies (assuming Comedy doesn't exist)
    await user.selectOptions(filterSelect, 'Comedy')
    
    await waitFor(() => {
      expect(screen.getByText('No movies found for this genre')).toBeInTheDocument()
    })
    
    expect(screen.getByText('Try selecting a different genre.')).toBeInTheDocument()
  })

  test('shows movie count for filtered results', async () => {
    const user = userEvent.setup()
    render(<GenreFilter />)
    
    const filterSelect = screen.getByRole('combobox', { name: /filter by genre/i })
    
    // Select Action genre
    await user.selectOptions(filterSelect, 'Action')
    
    await waitFor(() => {
      expect(screen.getByText('1 movie')).toBeInTheDocument()
    })
    
    // Select All Genres
    await user.selectOptions(filterSelect, '')
    
    await waitFor(() => {
      expect(screen.getByText('3 movies')).toBeInTheDocument()
    })
  })

  test('maintains filter state when movies are added', async () => {
    const user = userEvent.setup()
    render(<GenreFilter />)
    
    const filterSelect = screen.getByRole('combobox', { name: /filter by genre/i })
    
    // Select Action genre
    await user.selectOptions(filterSelect, 'Action')
    
    await waitFor(() => {
      expect(screen.getByText('The Matrix')).toBeInTheDocument()
    })
    
    // Simulate adding a new Action movie
    server.use(
      rest.get('http://localhost:8000/movies', (req, res, ctx) => {
        const genre = req.url.searchParams.get('genre')
        
        const allMovies = [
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
            id: 4,
            title: 'Die Hard',
            year: 1988,
            genre: 'Action',
            watched_status: false,
            created_at: '2025-01-27T10:00:00Z',
            updated_at: '2025-01-27T10:00:00Z'
          }
        ]
        
        const filteredMovies = genre 
          ? allMovies.filter(movie => movie.genre === genre)
          : allMovies
        
        return res(ctx.json({ movies: filteredMovies }))
      })
    )
    
    // Trigger refresh (simulate after adding movie)
    const refreshButton = screen.getByRole('button', { name: /refresh/i })
    await user.click(refreshButton)
    
    // Should still show Action movies only
    await waitFor(() => {
      expect(screen.getByText('The Matrix')).toBeInTheDocument()
      expect(screen.getByText('Die Hard')).toBeInTheDocument()
    })
    
    // Should show updated count
    expect(screen.getByText('2 movies')).toBeInTheDocument()
  })

  test('handles API error during filtering', async () => {
    // Mock error response
    server.use(
      rest.get('http://localhost:8000/movies', (req, res, ctx) => {
        return res(ctx.status(500), ctx.json({ detail: 'Internal server error' }))
      })
    )
    
    const user = userEvent.setup()
    render(<GenreFilter />)
    
    const filterSelect = screen.getByRole('combobox', { name: /filter by genre/i })
    
    // Try to filter
    await user.selectOptions(filterSelect, 'Action')
    
    await waitFor(() => {
      expect(screen.getByText('Error loading movies')).toBeInTheDocument()
    })
  })

  test('shows loading state during filter change', async () => {
    // Mock slow response
    server.use(
      rest.get('http://localhost:8000/movies', (req, res, ctx) => {
        return res(ctx.delay(1000), ctx.json({ movies: [] }))
      })
    )
    
    const user = userEvent.setup()
    render(<GenreFilter />)
    
    const filterSelect = screen.getByRole('combobox', { name: /filter by genre/i })
    
    // Change filter
    await user.selectOptions(filterSelect, 'Action')
    
    // Should show loading state
    expect(screen.getByText('Loading movies...')).toBeInTheDocument()
  })

  test('displays filter dropdown with proper styling', () => {
    render(<GenreFilter />)
    
    const filterSelect = screen.getByRole('combobox', { name: /filter by genre/i })
    
    // Should have proper styling classes
    expect(filterSelect).toHaveClass('border', 'rounded', 'px-3', 'py-2')
  })

  test('updates URL when filter changes', async () => {
    const user = userEvent.setup()
    render(<GenreFilter />)
    
    const filterSelect = screen.getByRole('combobox', { name: /filter by genre/i })
    
    // Select Action genre
    await user.selectOptions(filterSelect, 'Action')
    
    // Should update URL (if using URL state management)
    await waitFor(() => {
      expect(window.location.search).toContain('genre=Action')
    })
  })
})
