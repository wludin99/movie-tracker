# Movie Tracker App

A fullstack web application for managing your movie collection. Built with React (TypeScript) frontend and FastAPI (Python) backend.

## Features

- **View Movies**: Browse your movie collection with a clean, responsive interface
- **Add Movies**: Add new movies with title, year, and genre
- **Filter by Genre**: Filter movies by genre to find what you're looking for
- **Mark as Watched**: Toggle watched status for movies
- **Delete Movies**: Remove movies from your collection
- **Real-time Updates**: Changes are immediately reflected in the UI

## Tech Stack

### Backend
- **FastAPI**: Modern, fast web framework for building APIs
- **SQLAlchemy**: Python SQL toolkit and ORM
- **SQLite**: Lightweight database for local development
- **Alembic**: Database migration tool
- **Pydantic**: Data validation using Python type annotations
- **pytest**: Testing framework

### Frontend
- **React 18**: Modern React with hooks
- **TypeScript**: Type-safe JavaScript
- **Tailwind CSS**: Utility-first CSS framework
- **Jest & React Testing Library**: Testing framework
- **Vite**: Fast build tool and dev server

## Prerequisites

- Python 3.11+
- Node.js 18+
- npm or yarn

## Quick Start

### 1. Clone the Repository

```bash
git clone <repository-url>
cd fullstack-test
```

### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies with uv (recommended)
uv sync

# Or with pip
pip install -r requirements.txt

# Run database migrations
uv run alembic upgrade head

# Seed sample data (optional)
uv run python scripts/seed_data.py

# Start the development server
uv run uvicorn src.main:app --reload
```

The backend API will be available at `http://localhost:8000`

### 3. Frontend Setup

```bash
# Navigate to frontend directory (in a new terminal)
cd frontend

# Install dependencies
npm install

# Start the development server
npm run dev
```

The frontend will be available at `http://localhost:3000`

## API Documentation

Once the backend is running, you can access:

- **Interactive API docs**: `http://localhost:8000/docs`
- **ReDoc documentation**: `http://localhost:8000/redoc`
- **OpenAPI schema**: `http://localhost:8000/openapi.json`

## API Endpoints

### Movies

- `GET /movies` - List all movies (with optional genre filter)
- `POST /movies` - Create a new movie
- `PATCH /movies/{id}` - Update a movie (watched status)
- `DELETE /movies/{id}` - Delete a movie

### Example API Usage

```bash
# Get all movies
curl http://localhost:8000/movies

# Get movies by genre
curl "http://localhost:8000/movies?genre=Action"

# Create a new movie
curl -X POST "http://localhost:8000/movies" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "The Matrix",
    "year": 1999,
    "genre": "Action"
  }'

# Update movie watched status
curl -X PATCH "http://localhost:8000/movies/1" \
  -H "Content-Type: application/json" \
  -d '{
    "watched_status": true
  }'

# Delete a movie
curl -X DELETE "http://localhost:8000/movies/1"
```

## Database Schema

### Movie Table

| Field | Type | Description |
|-------|------|-------------|
| id | Integer | Primary key, auto-increment |
| title | String(255) | Movie title (required, unique) |
| year | Integer | Release year (1900-2025) |
| genre | String(100) | Movie genre (required) |
| watched_status | Boolean | Whether the movie has been watched |
| created_at | DateTime | Creation timestamp |
| updated_at | DateTime | Last update timestamp |

## Development

### Running Tests

#### Backend Tests

```bash
cd backend

# Run all tests
uv run pytest

# Run with coverage
uv run pytest --cov=src

# Run specific test categories
uv run pytest tests/unit/
uv run pytest tests/contract/
uv run pytest tests/performance/
```

#### Frontend Tests

```bash
cd frontend

# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

### Database Migrations

```bash
cd backend

# Create a new migration
uv run alembic revision --autogenerate -m "Description of changes"

# Apply migrations
uv run alembic upgrade head

# Rollback to previous migration
uv run alembic downgrade -1
```

### Code Quality

#### Backend

```bash
cd backend

# Format code with black
uv run black src/ tests/

# Lint with flake8
uv run flake8 src/ tests/

# Type checking with mypy
uv run mypy src/
```

#### Frontend

```bash
cd frontend

# Lint code
npm run lint

# Format code
npm run format

# Type checking
npm run type-check
```

## Project Structure

```
fullstack-test/
├── backend/
│   ├── src/
│   │   ├── api/           # API endpoints
│   │   ├── models/        # Database models
│   │   ├── services/      # Business logic
│   │   ├── database.py    # Database configuration
│   │   └── main.py        # FastAPI application
│   ├── tests/
│   │   ├── unit/          # Unit tests
│   │   ├── contract/      # API contract tests
│   │   └── performance/   # Performance tests
│   ├── scripts/           # Utility scripts
│   ├── alembic/           # Database migrations
│   └── pyproject.toml     # Python dependencies
├── frontend/
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── services/      # API service layer
│   │   ├── pages/         # Page components
│   │   └── main.tsx       # React application entry
│   ├── tests/
│   │   ├── unit/          # Unit tests
│   │   └── integration/   # Integration tests
│   └── package.json       # Node.js dependencies
└── specs/                 # Project specifications
```

## Sample Data

The application includes a sample data seeding script with 20 popular movies across various genres:

- Action: The Matrix, The Dark Knight, The Terminator
- Sci-Fi: Inception, Star Wars, Back to the Future
- Drama: Forrest Gump, The Shawshank Redemption
- Crime: Pulp Fiction, The Godfather, Goodfellas
- And more...

To seed the database:

```bash
cd backend
uv run python scripts/seed_data.py
```

## Performance

The application is designed for performance with:

- **API Response Times**: < 200ms for all endpoints
- **Frontend Load Time**: < 2 seconds initial load
- **Database Queries**: Optimized with proper indexing
- **Concurrent Requests**: Handles multiple simultaneous users

## Error Handling

The application includes comprehensive error handling:

- **Validation Errors**: Clear messages for invalid input
- **Network Errors**: Graceful handling of API failures
- **404 Errors**: Proper handling of missing resources
- **Server Errors**: User-friendly error messages

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

If you encounter any issues or have questions:

1. Check the [API documentation](http://localhost:8000/docs) when the backend is running
2. Review the test files for usage examples
3. Check the console for error messages
4. Ensure all prerequisites are installed correctly

## Future Enhancements

Potential features for future development:

- User authentication and personal movie collections
- Movie ratings and reviews
- Advanced filtering and sorting options
- Movie recommendations
- Export/import functionality
- Mobile app version
- Social features (sharing, following)
