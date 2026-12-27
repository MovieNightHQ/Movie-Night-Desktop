import type { Movie } from "@/constant/types";

type ShelfItem = {
  id: number;
  original_title?: string;
  original_name?: string;
  title?: string;
  name?: string;
  poster_path: string | null;
  backdrop_path?: string | null;
  release_date?: string;
  first_air_date?: string;
  vote_average: number;
  overview?: string;
};

export function toShelfMovies(
  items: ShelfItem[],
  mediaType: "movie" | "tv",
): Movie[] {
  return items.map((item) => ({
    adult: false,
    backdrop_path: item.backdrop_path || null,
    genre_ids: [],
    id: item.id,
    media_type: mediaType,
    original_language: "",
    original_title: item.original_title,
    original_name: item.original_name,
    overview: item.overview || "",
    popularity: 0,
    poster_path: item.poster_path,
    release_date: item.release_date,
    first_air_date: item.first_air_date,
    title: item.title,
    name: item.name,
    video: false,
    vote_average: item.vote_average,
    vote_count: 0,
    profile_path: "",
  }));
}
