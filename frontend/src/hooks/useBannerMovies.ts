import { useMemo } from "react";
import { useGenresMovie, useTrendingMovies } from "@movienighthq/tmdb/react";
import type { Genre, Movie } from "@/constant/types";

export function useBannerMovies() {
  const trendingQuery = useTrendingMovies("week");
  const genresQuery = useGenresMovie({});

  const slides = useMemo(
    () =>
      ((trendingQuery.data?.results ?? []) as Movie[]).filter(
        (item) => Boolean(item.backdrop_path),
      ),
    [trendingQuery.data],
  );

  const genres = useMemo(
    () => (genresQuery.data?.genres ?? []) as Genre[],
    [genresQuery.data],
  );

  return {
    slides,
    genres,
    isLoading: trendingQuery.isLoading || genresQuery.isLoading,
    isError: trendingQuery.isError || genresQuery.isError,
    refetch: () => Promise.all([trendingQuery.refetch(), genresQuery.refetch()]),
  };
}
