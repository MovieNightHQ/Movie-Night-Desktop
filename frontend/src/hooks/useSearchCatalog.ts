import { useQuery } from "@tanstack/react-query";
import { useTMDB } from "@movienighthq/tmdb/react";
import type { Movie } from "@/constant/types";

export type SearchMediaType = "multi" | "movie" | "tv" | "person";

interface SearchResponse {
  results?: Movie[];
  total_pages?: number;
  total_results?: number;
}

export function useSearchCatalog(
  query: string,
  page: number,
  mediaType: SearchMediaType,
) {
  const tmdb = useTMDB();
  const cleanQuery = query.trim();

  const result = useQuery({
    queryKey: ["tmdb", "search", mediaType, cleanQuery, page],
    queryFn: () =>
      tmdb.request<SearchResponse>({
        method: "GET",
        path: `/search/${mediaType}`,
        access: "public",
        query: {
          query: cleanQuery,
          page,
        },
        supportsLanguage: true,
        supportsRegion: true,
      }),
    enabled: cleanQuery.length > 0,
    staleTime: 1000 * 60 * 5,
  });

  return {
    movies: result.data?.results ?? [],
    totalPages: Math.min(result.data?.total_pages ?? 1, 500),
    totalResults: result.data?.total_results ?? 0,
    loading: cleanQuery.length > 0 && result.isLoading,
  };
}
