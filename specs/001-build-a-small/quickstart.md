# Quickstart: Movie Tracker App

## Setup Instructions

### Prerequisites
- Python 3.11+
- Node.js 18+
- npm or yarn

### Backend Setup
```bash
# Navigate to backend directory
cd backend

# Install dependencies with uv
uv sync

# Run database migrations
uv run alembic upgrade head

# Seed sample data (optional)
uv run python scripts/seed_data.py

# Start the server
uv run uvicorn main:app --reload
```

### Frontend Setup
```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start the development server
npm run dev
```

## Sample Data

The application starts with an empty database. To test with sample data:

```bash
# From backend directory
uv run python scripts/seed_data.py
```

This will add sample movies like:
- The Matrix (1999, Action)
- Inception (2010, Sci-Fi)
- The Dark Knight (2008, Action)
- Pulp Fiction (1994, Crime)
- Forrest Gump (1994, Drama)

## User Journey Validation

### Scenario 1: View Movie List
1. **Given** the application is running
2. **When** I navigate to `http://localhost:3000`
3. **Then** I see a list of movies (initially empty or with sample data from seed script)
4. **And** each movie shows title, year, and genre
5. **And** I can see the total count of movies

### Scenario 2: Add a New Movie
1. **Given** I am on the movie list page
2. **When** I click "Add Movie" button
3. **And** I fill in the form with:
   - Title: "The Matrix"
   - Year: 1999
   - Genre: "Action"
4. **And** I click "Submit"
5. **Then** the movie appears in the list
6. **And** the form is cleared

### Scenario 3: Filter Movies by Genre
1. **Given** I have movies in my list
2. **When** I select "Action" from the genre filter dropdown
3. **Then** only Action movies are displayed
4. **When** I select "All Genres"
5. **Then** all movies are displayed again

### Scenario 4: Mark Movie as Watched
1. **Given** I have movies in my list
2. **When** I click the "Mark as Watched" button for a movie
3. **Then** the movie shows as watched (visual indicator)
4. **And** the watched status is persisted

### Scenario 5: Delete a Movie
1. **Given** I have movies in my list
2. **When** I click the "Delete" button for a movie
3. **And** I confirm the deletion
4. **Then** the movie is removed from the list
5. **And** the movie is deleted from the database

## API Testing

### Test Movie Creation
```bash
curl -X POST "http://localhost:8000/movies" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "The Matrix",
    "year": 1999,
    "genre": "Action"
  }'
```

### Test Movie Listing
```bash
curl -X GET "http://localhost:8000/movies"
```

### Test Genre Filtering
```bash
curl -X GET "http://localhost:8000/movies?genre=Action"
```

### Test Movie Update
```bash
curl -X PATCH "http://localhost:8000/movies/1" \
  -H "Content-Type: application/json" \
  -d '{
    "watched_status": true
  }'
```

### Test Movie Deletion
```bash
curl -X DELETE "http://localhost:8000/movies/1"
```

## Validation Checklist

### Backend Validation
- [ ] API server starts without errors
- [ ] Database connection established
- [ ] All endpoints respond correctly
- [ ] Input validation works (empty title, invalid year)
- [ ] Error handling returns proper HTTP status codes

### Frontend Validation
- [ ] React app loads without errors
- [ ] Movie list displays correctly
- [ ] Add movie form works
- [ ] Genre filtering works
- [ ] Mark as watched functionality works
- [ ] Delete functionality works
- [ ] Error messages display properly

### Integration Validation
- [ ] Frontend successfully communicates with backend
- [ ] Data persists across page refreshes
- [ ] All user actions update the UI immediately
- [ ] Error states are handled gracefully

## Performance Validation

### Response Time Checks
- [ ] API responses under 200ms
- [ ] Frontend loads within 2 seconds
- [ ] Movie list renders within 1 second
- [ ] Form submissions complete within 500ms

### Error Handling Checks
- [ ] Network errors show user-friendly messages
- [ ] Validation errors display inline
- [ ] 404 errors handled gracefully
- [ ] Server errors don't crash the frontend
