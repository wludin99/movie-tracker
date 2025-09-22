/**
 * Integration test for mark as watched functionality.
 * 
 * This test validates the complete user journey of marking movies as watched.
 * Tests MUST fail before implementation (TDD approach).
 */

import React from 'react'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { rest } from 'msw'
import { setupServer } from 'msw/node'
import MovieCard from '../../src/components/MovieCard'

// Mock API server
const server = setupServer(
  rest.patch('http://localhost:8000/movies/:id', (req, res, ctx) => {
    const { id } = req.params
    const { watched_status } = req.body as { watched_status: boolean }
    
    return res(
      ctx.json({
        id: parseInt(id as string),
        title: 'The Matrix',
        year: 1999,
        genre: 'Action',
        watched_status,
        created_at: '2025-01-27T10:00:00Z',
        updated_at: '2025-01-27T10:00:00Z'
      })
    )
  }),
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
          }
        ]
      })
    )
  })
)

beforeAll(() => server.listen())
afterEach(() => server.resetHandlers())
afterAll(() => server.close())

describe('Mark as Watched Integration Tests', () => {
  test('displays mark as watched button for unwatched movies', () => {
    // This test will fail until MovieCard component is implemented
    const movie = {
      id: 1,
      title: 'The Matrix',
      year: 1999,
      genre: 'Action',
      watched_status: false,
      created_at: '2025-01-27T10:00:00Z',
      updated_at: '2025-01-27T10:00:00Z'
    }
    
    render(<MovieCard movie={movie} />)
    
    // Should show mark as watched button
    expect(screen.getByRole('button', { name: /mark as watched/i })).toBeInTheDocument()
    
    // Should show "Not Watched" status
    expect(screen.getByText('Not Watched')).toBeInTheDocument()
  })

  test('displays mark as unwatched button for watched movies', () => {
    const movie = {
      id: 1,
      title: 'The Matrix',
      year: 1999,
      genre: 'Action',
      watched_status: true,
      created_at: '2025-01-27T10:00:00Z',
      updated_at: '2025-01-27T10:00:00Z'
    }
    
    render(<MovieCard movie={movie} />)
    
    // Should show mark as unwatched button
    expect(screen.getByRole('button', { name: /mark as unwatched/i })).toBeInTheDocument()
    
    // Should show "Watched" status
    expect(screen.getByText('Watched')).toBeInTheDocument()
  })

  test('marks movie as watched when button is clicked', async () => {
    const user = userEvent.setup()
    const movie = {
      id: 1,
      title: 'The Matrix',
      year: 1999,
      genre: 'Action',
      watched_status: false,
      created_at: '2025-01-27T10:00:00Z',
      updated_at: '2025-01-27T10:00:00Z'
    }
    
    render(<MovieCard movie={movie} />)
    
    const markWatchedButton = screen.getByRole('button', { name: /mark as watched/i })
    
    // Click mark as watched
    await user.click(markWatchedButton)
    
    // Should show success message
    await waitFor(() => {
      expect(screen.getByText('Movie marked as watched!')).toBeInTheDocument()
    })
    
    // Should update the UI to show watched status
    expect(screen.getByText('Watched')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /mark as unwatched/i })).toBeInTheDocument()
  })

  test('marks movie as unwatched when button is clicked', async () => {
    const user = userEvent.setup()
    const movie = {
      id: 1,
      title: 'The Matrix',
      year: 1999,
      genre: 'Action',
      watched_status: true,
      created_at: '2025-01-27T10:00:00Z',
      updated_at: '2025-01-27T10:00:00Z'
    }
    
    render(<MovieCard movie={movie} />)
    
    const markUnwatchedButton = screen.getByRole('button', { name: /mark as unwatched/i })
    
    // Click mark as unwatched
    await user.click(markUnwatchedButton)
    
    // Should show success message
    await waitFor(() => {
      expect(screen.getByText('Movie marked as unwatched!')).toBeInTheDocument()
    })
    
    // Should update the UI to show unwatched status
    expect(screen.getByText('Not Watched')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /mark as watched/i })).toBeInTheDocument()
  })

  test('shows loading state during watched status update', async () => {
    // Mock slow response
    server.use(
      rest.patch('http://localhost:8000/movies/:id', (req, res, ctx) => {
        return res(ctx.delay(1000), ctx.json({}))
      })
    )
    
    const user = userEvent.setup()
    const movie = {
      id: 1,
      title: 'The Matrix',
      year: 1999,
      genre: 'Action',
      watched_status: false,
      created_at: '2025-01-27T10:00:00Z',
      updated_at: '2025-01-27T10:00:00Z'
    }
    
    render(<MovieCard movie={movie} />)
    
    const markWatchedButton = screen.getByRole('button', { name: /mark as watched/i })
    
    // Click mark as watched
    await user.click(markWatchedButton)
    
    // Should show loading state
    expect(screen.getByText('Updating...')).toBeInTheDocument()
    expect(markWatchedButton).toBeDisabled()
  })

  test('handles API error when marking as watched', async () => {
    // Mock error response
    server.use(
      rest.patch('http://localhost:8000/movies/:id', (req, res, ctx) => {
        return res(
          ctx.status(500),
          ctx.json({ detail: 'Internal server error' })
        )
      })
    )
    
    const user = userEvent.setup()
    const movie = {
      id: 1,
      title: 'The Matrix',
      year: 1999,
      genre: 'Action',
      watched_status: false,
      created_at: '2025-01-27T10:00:00Z',
      updated_at: '2025-01-27T10:00:00Z'
    }
    
    render(<MovieCard movie={movie} />)
    
    const markWatchedButton = screen.getByRole('button', { name: /mark as watched/i })
    
    // Click mark as watched
    await user.click(markWatchedButton)
    
    // Should show error message
    await waitFor(() => {
      expect(screen.getByText('Error updating movie')).toBeInTheDocument()
    })
    
    // Should still show original status
    expect(screen.getByText('Not Watched')).toBeInTheDocument()
  })

  test('handles movie not found error', async () => {
    // Mock 404 response
    server.use(
      rest.patch('http://localhost:8000/movies/:id', (req, res, ctx) => {
        return res(
          ctx.status(404),
          ctx.json({ detail: 'Movie not found' })
        )
      })
    )
    
    const user = userEvent.setup()
    const movie = {
      id: 1,
      title: 'The Matrix',
      year: 1999,
      genre: 'Action',
      watched_status: false,
      created_at: '2025-01-27T10:00:00Z',
      updated_at: '2025-01-27T10:00:00Z'
    }
    
    render(<MovieCard movie={movie} />)
    
    const markWatchedButton = screen.getByRole('button', { name: /mark as watched/i })
    
    // Click mark as watched
    await user.click(markWatchedButton)
    
    // Should show error message
    await waitFor(() => {
      expect(screen.getByText('Movie not found')).toBeInTheDocument()
    })
  })

  test('displays visual indicator for watched status', () => {
    const movie = {
      id: 1,
      title: 'The Matrix',
      year: 1999,
      genre: 'Action',
      watched_status: true,
      created_at: '2025-01-27T10:00:00Z',
      updated_at: '2025-01-27T10:00:00Z'
    }
    
    render(<MovieCard movie={movie} />)
    
    // Should have visual indicator for watched status
    const watchedIndicator = screen.getByTestId('watched-indicator')
    expect(watchedIndicator).toBeInTheDocument()
    expect(watchedIndicator).toHaveClass('text-green-600', 'bg-green-100')
  })

  test('displays visual indicator for unwatched status', () => {
    const movie = {
      id: 1,
      title: 'The Matrix',
      year: 1999,
      genre: 'Action',
      watched_status: false,
      created_at: '2025-01-27T10:00:00Z',
      updated_at: '2025-01-27T10:00:00Z'
    }
    
    render(<MovieCard movie={movie} />)
    
    // Should have visual indicator for unwatched status
    const unwatchedIndicator = screen.getByTestId('unwatched-indicator')
    expect(unwatchedIndicator).toBeInTheDocument()
    expect(unwatchedIndicator).toHaveClass('text-gray-600', 'bg-gray-100')
  })

  test('updates watched status optimistically', async () => {
    const user = userEvent.setup()
    const movie = {
      id: 1,
      title: 'The Matrix',
      year: 1999,
      genre: 'Action',
      watched_status: false,
      created_at: '2025-01-27T10:00:00Z',
      updated_at: '2025-01-27T10:00:00Z'
    }
    
    render(<MovieCard movie={movie} />)
    
    const markWatchedButton = screen.getByRole('button', { name: /mark as watched/i })
    
    // Click mark as watched
    await user.click(markWatchedButton)
    
    // Should immediately update UI (optimistic update)
    expect(screen.getByText('Watched')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /mark as unwatched/i })).toBeInTheDocument()
  })

  test('reverts optimistic update on error', async () => {
    // Mock error response
    server.use(
      rest.patch('http://localhost:8000/movies/:id', (req, res, ctx) => {
        return res(
          ctx.status(500),
          ctx.json({ detail: 'Internal server error' })
        )
      })
    )
    
    const user = userEvent.setup()
    const movie = {
      id: 1,
      title: 'The Matrix',
      year: 1999,
      genre: 'Action',
      watched_status: false,
      created_at: '2025-01-27T10:00:00Z',
      updated_at: '2025-01-27T10:00:00Z'
    }
    
    render(<MovieCard movie={movie} />)
    
    const markWatchedButton = screen.getByRole('button', { name: /mark as watched/i })
    
    // Click mark as watched
    await user.click(markWatchedButton)
    
    // Should revert to original state on error
    await waitFor(() => {
      expect(screen.getByText('Not Watched')).toBeInTheDocument()
    })
    
    expect(screen.getByRole('button', { name: /mark as watched/i })).toBeInTheDocument()
  })
})
