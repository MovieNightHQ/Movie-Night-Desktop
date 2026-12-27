import { useQuery } from "@tanstack/react-query";
import { useTMDB } from "@movienighthq/tmdb/react";
import type { TvDetail } from "@/constant/types";

export function useTvDetails(id?: string | null) {
  const tmdb = useTMDB();

  const query = useQuery({
    queryKey: ["tmdb", "tv", id],
    queryFn: () =>
      tmdb.request<TvDetail>({
        method: "GET",
        path: `/tv/${id}`,
        access: "public",
        query: {
          append_to_response: "credits,videos,recommendations,similar",
        },
        supportsLanguage: true,
      }),
    enabled: Boolean(id),
    staleTime: 1000 * 60 * 10,
  });

  return {
    tv: query.data ?? null,
    loading: query.isLoading,
    error: query.isError,
  };
}
