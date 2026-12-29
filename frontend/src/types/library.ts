import type { PlaylistVisibility } from "@movienighthq/supabase";

export interface SectionData {
  id?: number;
  endpoint: string;
  title: string;
  slug?: string;
  type?: string;
  created_at?: string;
}

export interface SectionProps {
  endpoint: string;
  title: string;
  slug?: string;
}

export interface Bookmark {
  movieID: number;
  overview: string;
  title: string;
  backdrop?: string;
  poster: string;
  type: "movie" | "tv";
}

export interface BookmarkData {
  status: string;
  created_at: string;
  movies: {
    movie_id: number;
    title: string;
    overview: string;
    poster_path: string | null;
    backdrop_path: string | null;
    type: string;
  } | null;
}

export interface StreamSource {
  id?: number;
  name: string;
  movie_url?: string;
  tv_url?: string | null;
  priority?: number;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
}

export type Visibility = PlaylistVisibility;

export type Playlist = {
  id: string;
  name: string;
  description?: string;
  visibility: Visibility;
  playlist_items?: { movie_id: number }[];
};

export interface PlaylistData {
  id: string;
  user_id: string;
  name: string;
  description: string;
  visibility: Visibility;
  slug: string;
  share_token: string;
  created_at: string;
  updated_at: string;
}
