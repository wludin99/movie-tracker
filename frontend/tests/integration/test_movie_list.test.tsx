/**
 * Integration test for movie list display functionality.
 * 
 * This test validates the complete user journey of viewing movies.
 * Tests MUST fail before implementation (TDD approach).
 */

import React from 'react'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { rest } from 'msw'
import { setupServer } from 'msw/node'
import MovieList from '../../src/components/MovieList'

// Mock API server
const server = setupServer(
  rest.get('http://localhost:8000/movies', (req, res, ctx) => {
    return res(
      ctx.json({
        movies: [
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
      })
    )
  })
)

beforeAll(() => server.listen())
afterEach(() => server.resetHandlers())
afterAll(() => server.close())

describe('MovieList Integration Tests', () => {
  test('displays list of movies with title, year, and genre', async () => {
    // This test will fail until MovieList component is implemented
    render(<MovieList />)
    
    // Wait for movies to load
    await waitFor(() => {
      expect(screen.getByText('The Matrix')).toBeInTheDocument()
      expect(screen.getByText('Inception')).toBeInTheDocument()
    })
    
    // Verify movie details are displayed
    expect(screen.getByText('1999')).toBeInTheDocument()
    expect(screen.getByText('2010')).toBeInTheDocument()
    expect(screen.getByText('Action')).toBeInTheDocument()
    expect(screen.getByText('Sci-Fi')).toBeInTheDocument()
  })

  test('displays watched status indicator', async () => {
    render(<MovieList />)
    
    await waitFor(() => {
      expect(screen.getByText('The Matrix')).toBeInTheDocument()
    })
    
    // Check for watched status indicators
    expect(screen.getByText('Not Watched')).toBeInTheDocument()
    expect(screen.getByText('Watched')).toBeInTheDocument()
  })

  test('shows loading state while fetching movies', () => {
    // Mock slow response
    server.use(
      rest.get('http://localhost:8000/movies', (req, res, ctx) => {
        return res(ctx.delay(1000), ctx.json({ movies: [] }))
      })
    )
    
    render(<MovieList />)
    
    // Should show loading indicator
    expect(screen.getByText('Loading movies...')).toBeInTheDocument()
  })

  test('displays empty state when no movies exist', async () => {
    // Mock empty response
    server.use(
      rest.get('http://localhost:8000/movies', (req, res, ctx) => {
        return res(ctx.json({ movies: [] }))
      })
    )
    
    render(<MovieList />)
    
    await waitFor(() => {
      expect(screen.getByText('No movies found')).toBeInTheDocument()
    })
    
    expect(screen.getByText('Add your first movie to get started!')).toBeInTheDocument()
  })

  test('handles API error gracefully', async () => {
    // Mock error response
    server.use(
      rest.get('http://localhost:8000/movies', (req, res, ctx) => {
        return res(ctx.status(500), ctx.json({ detail: 'Internal server error' }))
      })
    )
    
    render(<MovieList />)
    
    await waitFor(() => {
      expect(screen.getByText('Error loading movies')).toBeInTheDocument()
    })
    
    expect(screen.getByText('Please try again later.')).toBeInTheDocument()
  })

  test('displays movie count', async () => {
    render(<MovieList />)
    
    await waitFor(() => {
      expect(screen.getByText('The Matrix')).toBeInTheDocument()
    })
    
    // Should show total count
    expect(screen.getByText('2 movies')).toBeInTheDocument()
  })

  test('refreshes movie list when refresh button is clicked', async () => {
    const user = userEvent.setup()
    render(<MovieList />)
    
    await waitFor(() => {
      expect(screen.getByText('The Matrix')).toBeInTheDocument()
    })
    
    // Click refresh button
    const refreshButton = screen.getByRole('button', { name: /refresh/i })
    await user.click(refreshButton)
    
    // Should show loading state briefly
    expect(screen.getByText('Loading movies...')).toBeInTheDocument()
    
    // Then show movies again
    await waitFor(() => {
      expect(screen.getByText('The Matrix')).toBeInTheDocument()
    })
  })

  test('displays movies in responsive grid layout', async () => {
    render(<MovieList />)
    
    await waitFor(() => {
      expect(screen.getByText('The Matrix')).toBeInTheDocument()
    })
    
    // Check for grid container
    const movieGrid = screen.getByTestId('movie-grid')
    expect(movieGrid).toBeInTheDocument()
    expect(movieGrid).toHaveClass('grid')
  })

  test('shows movie cards with proper styling', async () => {
    render(<MovieList />)
    
    await waitFor(() => {
      expect(screen.getByText('The Matrix')).toBeInTheDocument()
    })
    
    // Check for movie cards
    const movieCards = screen.getAllByTestId('movie-card')
    expect(movieCards).toHaveLength(2)
    
    // Each card should have proper styling
    movieCards.forEach(card => {
      expect(card).toHaveClass('bg-white', 'shadow', 'rounded-lg')
    })
  })
})
