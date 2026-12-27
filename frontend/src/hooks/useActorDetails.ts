import { useQuery } from "@tanstack/react-query";
import { useTMDB } from "@movienighthq/tmdb/react";
import type { ActorDetail } from "@/constant/types";

export function useActorDetails(id?: string | null) {
  const tmdb = useTMDB();

  const query = useQuery({
    queryKey: ["tmdb", "person", id],
    queryFn: () =>
      tmdb.request<ActorDetail>({
        method: "GET",
        path: `/person/${id}`,
        access: "public",
        query: {
          append_to_response: "movie_credits,tv_credits,external_ids,images",
        },
        supportsLanguage: true,
      }),
    enabled: Boolean(id),
    staleTime: 1000 * 60 * 10,
  });

  return {
    actor: query.data ?? null,
    loading: query.isLoading,
    error: query.isError,
  };
}
