// Shared types for the Movie Tracker application

export interface Movie {
  id: number;
  title: string;
  year: number;
  genre: string;
  watched_status: boolean;
  created_at: string;
  updated_at: string;
}

export interface MovieCreate {
  title: string;
  year: number;
  genre: string;
  watched_status?: boolean;
}

export interface MovieUpdate {
  title?: string;
  year?: number;
  genre?: string;
  watched_status?: boolean;
}

export interface ApiError {
  detail: string;
}
