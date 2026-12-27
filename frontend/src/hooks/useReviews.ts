import { useQuery } from "@tanstack/react-query";
import { useTMDB } from "@movienighthq/tmdb/react";
import type { Review } from "@/constant/types";

interface ReviewsResponse {
  results?: Review[];
}

export function useReviews(
  id: string,
  type: "movie" | "tv",
  enabled: boolean,
) {
  const tmdb = useTMDB();

  const query = useQuery({
    queryKey: ["tmdb", type, id, "reviews"],
    queryFn: () =>
      tmdb.request<ReviewsResponse>({
        method: "GET",
        path: `/${type}/${id}/reviews`,
        access: "public",
        supportsLanguage: true,
      }),
    enabled: enabled && Boolean(id),
    staleTime: 1000 * 60 * 10,
  });

  return {
    reviews: query.data?.results ?? [],
    isLoading: query.isLoading,
  };
}
