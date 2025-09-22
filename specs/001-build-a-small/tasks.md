# Tasks: Movie Tracker App

**Input**: Design documents from `/specs/001-build-a-small/`
**Prerequisites**: plan.md (required), research.md, data-model.md, contracts/

## Execution Flow (main)
```
1. Load plan.md from feature directory
   → If not found: ERROR "No implementation plan found"
   → Extract: tech stack, libraries, structure
2. Load optional design documents:
   → data-model.md: Extract entities → model tasks
   → contracts/: Each file → contract test task
   → research.md: Extract decisions → setup tasks
3. Generate tasks by category:
   → Setup: project init, dependencies, linting
   → Tests: contract tests, integration tests
   → Core: models, services, CLI commands
   → Integration: DB, middleware, logging
   → Polish: unit tests, performance, docs
4. Apply task rules:
   → Different files = mark [P] for parallel
   → Same file = sequential (no [P])
   → Tests before implementation (TDD)
5. Number tasks sequentially (T001, T002...)
6. Generate dependency graph
7. Create parallel execution examples
8. Validate task completeness:
   → All contracts have tests?
   → All entities have models?
   → All endpoints implemented?
9. Return: SUCCESS (tasks ready for execution)
```

## Format: `[ID] [P?] Description`
- **[P]**: Can run in parallel (different files, no dependencies)
- Include exact file paths in descriptions

## Path Conventions
- **Web app**: `backend/src/`, `frontend/src/`
- Paths based on plan.md structure (Option 2: Web application)

## Phase 3.1: Setup
- [x] T001 Create project structure with backend/ and frontend/ directories
- [x] T002 Initialize backend Python project with FastAPI dependencies in backend/requirements.txt
- [x] T003 Initialize frontend React TypeScript project with dependencies in frontend/package.json
- [x] T004 [P] Configure backend linting (black, flake8) in backend/pyproject.toml
- [x] T005 [P] Configure frontend linting (ESLint, Prettier) in frontend/.eslintrc.js
- [x] T006 [P] Setup SQLAlchemy and Alembic for database in backend/
- [x] T007 [P] Setup Tailwind CSS in frontend/

## Phase 3.2: Tests First (TDD) ⚠️ MUST COMPLETE BEFORE 3.3
**CRITICAL: These tests MUST be written and MUST FAIL before ANY implementation**
- [x] T008 [P] Contract test GET /movies in backend/tests/contract/test_movies_get.py
- [x] T009 [P] Contract test POST /movies in backend/tests/contract/test_movies_post.py
- [x] T010 [P] Contract test PATCH /movies/{id} in backend/tests/contract/test_movies_patch.py
- [x] T011 [P] Contract test DELETE /movies/{id} in backend/tests/contract/test_movies_delete.py
- [x] T012 [P] Integration test movie list display in frontend/tests/integration/test_movie_list.test.tsx
- [x] T013 [P] Integration test add movie form in frontend/tests/integration/test_add_movie.test.tsx
- [x] T014 [P] Integration test genre filtering in frontend/tests/integration/test_genre_filter.test.tsx
- [x] T015 [P] Integration test mark as watched in frontend/tests/integration/test_mark_watched.test.tsx
- [x] T016 [P] Integration test delete movie in frontend/tests/integration/test_delete_movie.test.tsx

## Phase 3.3: Core Implementation (ONLY after tests are failing)
- [x] T017 [P] Movie model in backend/src/models/movie.py
- [x] T018 [P] MovieService CRUD operations in backend/src/services/movie_service.py
- [x] T019 [P] MovieList component in frontend/src/components/MovieList.tsx
- [x] T020 [P] AddMovieForm component in frontend/src/components/AddMovieForm.tsx
- [x] T021 [P] GenreFilter component in frontend/src/components/GenreFilter.tsx
- [x] T022 [P] MovieCard component in frontend/src/components/MovieCard.tsx
- [x] T023 GET /movies endpoint in backend/src/api/movies.py
- [x] T024 POST /movies endpoint in backend/src/api/movies.py
- [x] T025 PATCH /movies/{id} endpoint in backend/src/api/movies.py
- [x] T026 DELETE /movies/{id} endpoint in backend/src/api/movies.py
- [x] T027 Input validation for movie creation in backend/src/api/movies.py
- [x] T028 Error handling and logging in backend/src/api/movies.py

## Phase 3.4: Integration
- [x] T029 Connect MovieService to SQLite database in backend/src/database.py
- [x] T030 Database migration for movies table in backend/alembic/versions/
- [x] T031 Frontend API service for movie operations in frontend/src/services/movieApi.ts
- [x] T032 Main App component with routing in frontend/src/App.tsx
- [x] T033 CORS configuration for backend in backend/main.py
- [x] T034 Error boundary for frontend in frontend/src/components/ErrorBoundary.tsx

## Phase 3.5: Polish
- [x] T035 [P] Unit tests for Movie model validation in backend/tests/unit/test_movie_model.py
- [x] T036 [P] Unit tests for MovieService in backend/tests/unit/test_movie_service.py
- [x] T037 [P] Unit tests for MovieList component in frontend/tests/unit/MovieList.test.tsx
- [x] T038 [P] Unit tests for AddMovieForm component in frontend/tests/unit/AddMovieForm.test.tsx
- [x] T039 Performance tests for API endpoints (<200ms) in backend/tests/performance/
- [x] T040 [P] Update README.md with setup instructions
- [x] T041 [P] Add sample data seeding script in backend/scripts/seed_data.py
- [x] T042 Remove code duplication and optimize imports
- [x] T043 Run quickstart.md validation scenarios

## Dependencies
- Tests (T008-T016) before implementation (T017-T028)
- T017 blocks T018, T029
- T018 blocks T023-T026
- T019-T022 blocks T031
- T023-T026 blocks T031
- T029 blocks T030
- Implementation before polish (T035-T043)

## Parallel Examples
```
# Launch T008-T016 together (Contract and Integration Tests):
Task: "Contract test GET /movies in backend/tests/contract/test_movies_get.py"
Task: "Contract test POST /movies in backend/tests/contract/test_movies_post.py"
Task: "Contract test PATCH /movies/{id} in backend/tests/contract/test_movies_patch.py"
Task: "Contract test DELETE /movies/{id} in backend/tests/contract/test_movies_delete.py"
Task: "Integration test movie list display in frontend/tests/integration/test_movie_list.test.tsx"
Task: "Integration test add movie form in frontend/tests/integration/test_add_movie.test.tsx"
Task: "Integration test genre filtering in frontend/tests/integration/test_genre_filter.test.tsx"
Task: "Integration test mark as watched in frontend/tests/integration/test_mark_watched.test.tsx"
Task: "Integration test delete movie in frontend/tests/integration/test_delete_movie.test.tsx"

# Launch T017-T022 together (Models and Components):
Task: "Movie model in backend/src/models/movie.py"
Task: "MovieService CRUD operations in backend/src/services/movie_service.py"
Task: "MovieList component in frontend/src/components/MovieList.tsx"
Task: "AddMovieForm component in frontend/src/components/AddMovieForm.tsx"
Task: "GenreFilter component in frontend/src/components/GenreFilter.tsx"
Task: "MovieCard component in frontend/src/components/MovieCard.tsx"

# Launch T035-T038 together (Unit Tests):
Task: "Unit tests for Movie model validation in backend/tests/unit/test_movie_model.py"
Task: "Unit tests for MovieService in backend/tests/unit/test_movie_service.py"
Task: "Unit tests for MovieList component in frontend/tests/unit/MovieList.test.tsx"
Task: "Unit tests for AddMovieForm component in frontend/tests/unit/AddMovieForm.test.tsx"
```

## Notes
- [P] tasks = different files, no dependencies
- Verify tests fail before implementing
- Commit after each task
- Follow TDD: Red → Green → Refactor
- Backend-first development approach per constitution
- All components must be TypeScript with proper interfaces

## Task Generation Rules
*Applied during main() execution*

1. **From Contracts**:
   - movies-api.yaml → 4 contract test tasks [P] (GET, POST, PATCH, DELETE)
   - Each endpoint → implementation task
   
2. **From Data Model**:
   - Movie entity → model creation task [P]
   - MovieService → service layer task
   
3. **From User Stories**:
   - 5 user scenarios → 5 integration test tasks [P]
   - Quickstart scenarios → validation tasks

4. **Ordering**:
   - Setup → Tests → Models → Services → Endpoints → Polish
   - Dependencies block parallel execution

## Validation Checklist
*GATE: Checked by main() before returning*

- [x] All contracts have corresponding tests (4 contract tests)
- [x] All entities have model tasks (Movie model)
- [x] All tests come before implementation (TDD approach)
- [x] Parallel tasks truly independent (different files)
- [x] Each task specifies exact file path
- [x] No task modifies same file as another [P] task
