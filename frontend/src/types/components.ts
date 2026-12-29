import type { Cast, Movie, Season } from "./media";

export interface CastSectionProps {
  cast: Cast[];
  limit?: number;
  movieId?: string;
  navig: string;
}

export interface RatingStarsProps {
  rating: number;
}

export interface TvSeasonCardProps {
  season: Season;
  seriesId: string;
  seriesName: string;
}

export interface MovieCardProps {
  movie: Movie;
  size?: "small" | "medium" | "large" | "full";
  onRemove?: (movieId: number) => void;
  removing?: boolean;
}

export interface MessageParserProps {
  content: string;
}

export interface LoadingModelProps {
  message?: string;
}

export interface DashboardMovieCardProps {
  movie_id: number;
  title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  type: string;
  status: string;
}
