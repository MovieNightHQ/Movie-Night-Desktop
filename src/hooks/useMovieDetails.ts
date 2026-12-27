import { useQuery } from "@tanstack/react-query";
import { useTMDB } from "@movienighthq/tmdb/react";
import type { Collection, MovieDetail } from "@/constant/types";

export function useMovieDetails(id?: string | null) {
  const tmdb = useTMDB();

  const movieQuery = useQuery({
    queryKey: ["tmdb", "movie", id],
    queryFn: () =>
      tmdb.request<MovieDetail>({
        method: "GET",
        path: `/movie/${id}`,
        access: "public",
        query: {
          append_to_response: "credits,videos,recommendations,similar",
        },
        supportsLanguage: true,
      }),
    enabled: Boolean(id),
    staleTime: 1000 * 60 * 10,
  });

  const collectionId = movieQuery.data?.belongs_to_collection?.id;

  const collectionQuery = useQuery({
    queryKey: ["tmdb", "collection", collectionId],
    queryFn: () =>
      tmdb.request<Collection>({
        method: "GET",
        path: `/collection/${collectionId}`,
        access: "public",
        supportsLanguage: true,
      }),
    enabled: Boolean(collectionId),
    staleTime: 1000 * 60 * 15,
  });

  return {
    movie: movieQuery.data ?? null,
    collection: collectionQuery.data ?? null,
    loading: movieQuery.isLoading,
    error: movieQuery.isError,
  };
}
