import { useQuery } from "@tanstack/react-query";
import { useTMDB } from "@movienighthq/tmdb/react";
import type { SeasonDetail } from "@/constant/types";
import { useTvDetails } from "./useTvDetails";

export function useTvSeasonDetails(
  id: string | null | undefined,
  seasonNumber: string,
) {
  const tmdb = useTMDB();
  const { tv, loading: tvLoading, error: tvError } = useTvDetails(id);

  const seasonQuery = useQuery({
    queryKey: ["tmdb", "tv", id, "season", seasonNumber],
    queryFn: () =>
      tmdb.request<SeasonDetail>({
        method: "GET",
        path: `/tv/${id}/season/${seasonNumber}`,
        access: "public",
        query: {
          append_to_response: "credits,videos",
        },
        supportsLanguage: true,
      }),
    enabled: Boolean(id) && Boolean(seasonNumber),
    staleTime: 1000 * 60 * 10,
  });

  return {
    series: tv,
    season: seasonQuery.data ?? null,
    loading: tvLoading || seasonQuery.isLoading,
    error: tvError || seasonQuery.isError,
  };
}
