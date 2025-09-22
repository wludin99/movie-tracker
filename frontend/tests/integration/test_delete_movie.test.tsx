/**
 * Integration test for delete movie functionality.
 * 
 * This test validates the complete user journey of deleting movies.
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
  rest.delete('http://localhost:8000/movies/:id', (req, res, ctx) => {
    return res(ctx.status(204))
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

describe('Delete Movie Integration Tests', () => {
  test('displays delete button for each movie', () => {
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
    
    // Should show delete button
    expect(screen.getByRole('button', { name: /delete/i })).toBeInTheDocument()
  })

  test('shows confirmation dialog when delete button is clicked', async () => {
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
    
    const deleteButton = screen.getByRole('button', { name: /delete/i })
    
    // Click delete button
    await user.click(deleteButton)
    
    // Should show confirmation dialog
    expect(screen.getByText('Delete Movie')).toBeInTheDocument()
    expect(screen.getByText('Are you sure you want to delete "The Matrix"?')).toBeInTheDocument()
    
    // Should show confirm and cancel buttons
    expect(screen.getByRole('button', { name: /confirm/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /cancel/i })).toBeInTheDocument()
  })

  test('deletes movie when confirmed', async () => {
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
    
    const deleteButton = screen.getByRole('button', { name: /delete/i })
    
    // Click delete button
    await user.click(deleteButton)
    
    // Click confirm
    const confirmButton = screen.getByRole('button', { name: /confirm/i })
    await user.click(confirmButton)
    
    // Should show success message
    await waitFor(() => {
      expect(screen.getByText('Movie deleted successfully!')).toBeInTheDocument()
    })
    
    // Movie should be removed from UI
    expect(screen.queryByText('The Matrix')).not.toBeInTheDocument()
  })

  test('cancels deletion when cancel button is clicked', async () => {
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
    
    const deleteButton = screen.getByRole('button', { name: /delete/i })
    
    // Click delete button
    await user.click(deleteButton)
    
    // Click cancel
    const cancelButton = screen.getByRole('button', { name: /cancel/i })
    await user.click(cancelButton)
    
    // Dialog should be closed
    expect(screen.queryByText('Delete Movie')).not.toBeInTheDocument()
    
    // Movie should still be visible
    expect(screen.getByText('The Matrix')).toBeInTheDocument()
  })

  test('closes dialog when clicking outside', async () => {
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
    
    const deleteButton = screen.getByRole('button', { name: /delete/i })
    
    // Click delete button
    await user.click(deleteButton)
    
    // Click outside dialog (on backdrop)
    const backdrop = screen.getByTestId('dialog-backdrop')
    await user.click(backdrop)
    
    // Dialog should be closed
    expect(screen.queryByText('Delete Movie')).not.toBeInTheDocument()
  })

  test('handles API error when deleting movie', async () => {
    // Mock error response
    server.use(
      rest.delete('http://localhost:8000/movies/:id', (req, res, ctx) => {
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
    
    const deleteButton = screen.getByRole('button', { name: /delete/i })
    
    // Click delete button
    await user.click(deleteButton)
    
    // Click confirm
    const confirmButton = screen.getByRole('button', { name: /confirm/i })
    await user.click(confirmButton)
    
    // Should show error message
    await waitFor(() => {
      expect(screen.getByText('Error deleting movie')).toBeInTheDocument()
    })
    
    // Movie should still be visible
    expect(screen.getByText('The Matrix')).toBeInTheDocument()
  })

  test('handles movie not found error', async () => {
    // Mock 404 response
    server.use(
      rest.delete('http://localhost:8000/movies/:id', (req, res, ctx) => {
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
    
    const deleteButton = screen.getByRole('button', { name: /delete/i })
    
    // Click delete button
    await user.click(deleteButton)
    
    // Click confirm
    const confirmButton = screen.getByRole('button', { name: /confirm/i })
    await user.click(confirmButton)
    
    // Should show error message
    await waitFor(() => {
      expect(screen.getByText('Movie not found')).toBeInTheDocument()
    })
  })

  test('shows loading state during deletion', async () => {
    // Mock slow response
    server.use(
      rest.delete('http://localhost:8000/movies/:id', (req, res, ctx) => {
        return res(ctx.delay(1000), ctx.status(204))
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
    
    const deleteButton = screen.getByRole('button', { name: /delete/i })
    
    // Click delete button
    await user.click(deleteButton)
    
    // Click confirm
    const confirmButton = screen.getByRole('button', { name: /confirm/i })
    await user.click(confirmButton)
    
    // Should show loading state
    expect(screen.getByText('Deleting...')).toBeInTheDocument()
    expect(confirmButton).toBeDisabled()
  })

  test('disables delete button during deletion', async () => {
    // Mock slow response
    server.use(
      rest.delete('http://localhost:8000/movies/:id', (req, res, ctx) => {
        return res(ctx.delay(1000), ctx.status(204))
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
    
    const deleteButton = screen.getByRole('button', { name: /delete/i })
    
    // Click delete button
    await user.click(deleteButton)
    
    // Click confirm
    const confirmButton = screen.getByRole('button', { name: /confirm/i })
    await user.click(confirmButton)
    
    // Delete button should be disabled
    expect(deleteButton).toBeDisabled()
  })

  test('shows confirmation dialog with proper styling', async () => {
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
    
    const deleteButton = screen.getByRole('button', { name: /delete/i })
    
    // Click delete button
    await user.click(deleteButton)
    
    // Dialog should have proper styling
    const dialog = screen.getByTestId('delete-dialog')
    expect(dialog).toBeInTheDocument()
    expect(dialog).toHaveClass('fixed', 'inset-0', 'bg-black', 'bg-opacity-50')
    
    const dialogContent = screen.getByTestId('dialog-content')
    expect(dialogContent).toHaveClass('bg-white', 'rounded-lg', 'p-6')
  })

  test('confirms deletion with Enter key', async () => {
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
    
    const deleteButton = screen.getByRole('button', { name: /delete/i })
    
    // Click delete button
    await user.click(deleteButton)
    
    // Press Enter key
    await user.keyboard('{Enter}')
    
    // Should delete the movie
    await waitFor(() => {
      expect(screen.getByText('Movie deleted successfully!')).toBeInTheDocument()
    })
  })

  test('cancels deletion with Escape key', async () => {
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
    
    const deleteButton = screen.getByRole('button', { name: /delete/i })
    
    // Click delete button
    await user.click(deleteButton)
    
    // Press Escape key
    await user.keyboard('{Escape}')
    
    // Dialog should be closed
    expect(screen.queryByText('Delete Movie')).not.toBeInTheDocument()
    
    // Movie should still be visible
    expect(screen.getByText('The Matrix')).toBeInTheDocument()
  })
})
