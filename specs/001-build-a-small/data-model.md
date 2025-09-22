# Data Model: Movie Tracker App

## Movie Entity

### Fields
- **id**: Integer, Primary Key, Auto-increment
- **title**: String, Required, Max 255 characters
- **year**: Integer, Required, Range 1900-2025
- **genre**: String, Required, Max 100 characters
- **watched_status**: Boolean, Default False
- **created_at**: DateTime, Auto-generated on creation
- **updated_at**: DateTime, Auto-updated on modification

### Validation Rules
- **title**: Must not be empty, must be unique (case-insensitive)
- **year**: Must be between 1900 and 2025 (inclusive)
- **genre**: Must not be empty, case-insensitive
- **watched_status**: Boolean value, defaults to False

### State Transitions
- **watched_status**: Can be toggled between True and False
- **created_at**: Set once on creation, never modified
- **updated_at**: Updated on any field modification

### Relationships
- No foreign key relationships (single entity model)
- Genre filtering is handled at query level, not relationship level

### Indexes
- **Primary Key**: id (auto-created)
- **Unique Index**: title (case-insensitive)
- **Query Index**: genre (for filtering performance)
- **Query Index**: watched_status (for filtering watched movies)

### Business Rules
1. Each movie must have a unique title (case-insensitive)
2. Year must be reasonable (1900-2025 range)
3. Genre is required for filtering functionality
4. Watched status defaults to False for new movies
5. All timestamps are automatically managed by the system
