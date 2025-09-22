/**
 * Integration test for add movie form functionality.
 * 
 * This test validates the complete user journey of adding a new movie.
 * Tests MUST fail before implementation (TDD approach).
 */

import React from 'react'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { rest } from 'msw'
import { setupServer } from 'msw/node'
import AddMovieForm from '../../src/components/AddMovieForm'

// Mock API server
const server = setupServer(
  rest.post('http://localhost:8000/movies', (req, res, ctx) => {
    return res(
      ctx.status(201),
      ctx.json({
        id: 3,
        title: 'The Matrix',
        year: 1999,
        genre: 'Action',
        watched_status: false,
        created_at: '2025-01-27T10:00:00Z',
        updated_at: '2025-01-27T10:00:00Z'
      })
    )
  }),
  rest.get('http://localhost:8000/movies', (req, res, ctx) => {
    return res(
      ctx.json({
        movies: []
      })
    )
  })
)

beforeAll(() => server.listen())
afterEach(() => server.resetHandlers())
afterAll(() => server.close())

describe('AddMovieForm Integration Tests', () => {
  test('displays form with title, year, and genre fields', () => {
    // This test will fail until AddMovieForm component is implemented
    render(<AddMovieForm />)
    
    // Check for form fields
    expect(screen.getByLabelText(/title/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/year/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/genre/i)).toBeInTheDocument()
    
    // Check for submit button
    expect(screen.getByRole('button', { name: /add movie/i })).toBeInTheDocument()
  })

  test('allows user to fill out form fields', async () => {
    const user = userEvent.setup()
    render(<AddMovieForm />)
    
    // Fill out the form
    const titleInput = screen.getByLabelText(/title/i)
    const yearInput = screen.getByLabelText(/year/i)
    const genreInput = screen.getByLabelText(/genre/i)
    
    await user.type(titleInput, 'The Matrix')
    await user.type(yearInput, '1999')
    await user.type(genreInput, 'Action')
    
    // Verify values are set
    expect(titleInput).toHaveValue('The Matrix')
    expect(yearInput).toHaveValue('1999')
    expect(genreInput).toHaveValue('Action')
  })

  test('submits form and creates new movie', async () => {
    const user = userEvent.setup()
    render(<AddMovieForm />)
    
    // Fill out the form
    const titleInput = screen.getByLabelText(/title/i)
    const yearInput = screen.getByLabelText(/year/i)
    const genreInput = screen.getByLabelText(/genre/i)
    const submitButton = screen.getByRole('button', { name: /add movie/i })
    
    await user.type(titleInput, 'The Matrix')
    await user.type(yearInput, '1999')
    await user.type(genreInput, 'Action')
    
    // Submit the form
    await user.click(submitButton)
    
    // Should show success message
    await waitFor(() => {
      expect(screen.getByText('Movie added successfully!')).toBeInTheDocument()
    })
    
    // Form should be cleared
    expect(titleInput).toHaveValue('')
    expect(yearInput).toHaveValue('')
    expect(genreInput).toHaveValue('')
  })

  test('validates required fields', async () => {
    const user = userEvent.setup()
    render(<AddMovieForm />)
    
    const submitButton = screen.getByRole('button', { name: /add movie/i })
    
    // Try to submit empty form
    await user.click(submitButton)
    
    // Should show validation errors
    expect(screen.getByText('Title is required')).toBeInTheDocument()
    expect(screen.getByText('Year is required')).toBeInTheDocument()
    expect(screen.getByText('Genre is required')).toBeInTheDocument()
  })

  test('validates year range (1900-2025)', async () => {
    const user = userEvent.setup()
    render(<AddMovieForm />)
    
    const titleInput = screen.getByLabelText(/title/i)
    const yearInput = screen.getByLabelText(/year/i)
    const genreInput = screen.getByLabelText(/genre/i)
    const submitButton = screen.getByRole('button', { name: /add movie/i })
    
    // Test year too old
    await user.type(titleInput, 'Old Movie')
    await user.type(yearInput, '1800')
    await user.type(genreInput, 'Drama')
    await user.click(submitButton)
    
    expect(screen.getByText('Year must be between 1900 and 2025')).toBeInTheDocument()
    
    // Clear and test year too new
    await user.clear(yearInput)
    await user.type(yearInput, '2030')
    await user.click(submitButton)
    
    expect(screen.getByText('Year must be between 1900 and 2025')).toBeInTheDocument()
  })

  test('validates title is not empty', async () => {
    const user = userEvent.setup()
    render(<AddMovieForm />)
    
    const titleInput = screen.getByLabelText(/title/i)
    const yearInput = screen.getByLabelText(/year/i)
    const genreInput = screen.getByLabelText(/genre/i)
    const submitButton = screen.getByRole('button', { name: /add movie/i })
    
    // Fill form with empty title
    await user.type(titleInput, '   ') // Only spaces
    await user.type(yearInput, '1999')
    await user.type(genreInput, 'Action')
    await user.click(submitButton)
    
    expect(screen.getByText('Title cannot be empty')).toBeInTheDocument()
  })

  test('validates genre is not empty', async () => {
    const user = userEvent.setup()
    render(<AddMovieForm />)
    
    const titleInput = screen.getByLabelText(/title/i)
    const yearInput = screen.getByLabelText(/year/i)
    const genreInput = screen.getByLabelText(/genre/i)
    const submitButton = screen.getByRole('button', { name: /add movie/i })
    
    // Fill form with empty genre
    await user.type(titleInput, 'The Matrix')
    await user.type(yearInput, '1999')
    await user.type(genreInput, '   ') // Only spaces
    await user.click(submitButton)
    
    expect(screen.getByText('Genre cannot be empty')).toBeInTheDocument()
  })

  test('handles duplicate movie title error', async () => {
    // Mock duplicate title error
    server.use(
      rest.post('http://localhost:8000/movies', (req, res, ctx) => {
        return res(
          ctx.status(409),
          ctx.json({ detail: 'Movie with this title already exists' })
        )
      })
    )
    
    const user = userEvent.setup()
    render(<AddMovieForm />)
    
    const titleInput = screen.getByLabelText(/title/i)
    const yearInput = screen.getByLabelText(/year/i)
    const genreInput = screen.getByLabelText(/genre/i)
    const submitButton = screen.getByRole('button', { name: /add movie/i })
    
    await user.type(titleInput, 'The Matrix')
    await user.type(yearInput, '1999')
    await user.type(genreInput, 'Action')
    await user.click(submitButton)
    
    await waitFor(() => {
      expect(screen.getByText('Movie with this title already exists')).toBeInTheDocument()
    })
  })

  test('handles server error gracefully', async () => {
    // Mock server error
    server.use(
      rest.post('http://localhost:8000/movies', (req, res, ctx) => {
        return res(
          ctx.status(500),
          ctx.json({ detail: 'Internal server error' })
        )
      })
    )
    
    const user = userEvent.setup()
    render(<AddMovieForm />)
    
    const titleInput = screen.getByLabelText(/title/i)
    const yearInput = screen.getByLabelText(/year/i)
    const genreInput = screen.getByLabelText(/genre/i)
    const submitButton = screen.getByRole('button', { name: /add movie/i })
    
    await user.type(titleInput, 'The Matrix')
    await user.type(yearInput, '1999')
    await user.type(genreInput, 'Action')
    await user.click(submitButton)
    
    await waitFor(() => {
      expect(screen.getByText('Error adding movie')).toBeInTheDocument()
    })
    
    expect(screen.getByText('Please try again later.')).toBeInTheDocument()
  })

  test('shows loading state during submission', async () => {
    // Mock slow response
    server.use(
      rest.post('http://localhost:8000/movies', (req, res, ctx) => {
        return res(ctx.delay(1000), ctx.status(201), ctx.json({}))
      })
    )
    
    const user = userEvent.setup()
    render(<AddMovieForm />)
    
    const titleInput = screen.getByLabelText(/title/i)
    const yearInput = screen.getByLabelText(/year/i)
    const genreInput = screen.getByLabelText(/genre/i)
    const submitButton = screen.getByRole('button', { name: /add movie/i })
    
    await user.type(titleInput, 'The Matrix')
    await user.type(yearInput, '1999')
    await user.type(genreInput, 'Action')
    await user.click(submitButton)
    
    // Should show loading state
    expect(screen.getByText('Adding movie...')).toBeInTheDocument()
    expect(submitButton).toBeDisabled()
  })

  test('disables submit button when form is invalid', async () => {
    render(<AddMovieForm />)
    
    const submitButton = screen.getByRole('button', { name: /add movie/i })
    
    // Should be disabled initially
    expect(submitButton).toBeDisabled()
    
    // Should be enabled when form is valid
    const user = userEvent.setup()
    const titleInput = screen.getByLabelText(/title/i)
    const yearInput = screen.getByLabelText(/year/i)
    const genreInput = screen.getByLabelText(/genre/i)
    
    await user.type(titleInput, 'The Matrix')
    await user.type(yearInput, '1999')
    await user.type(genreInput, 'Action')
    
    expect(submitButton).toBeEnabled()
  })
})
