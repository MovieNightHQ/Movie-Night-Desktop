import { useQuery } from "@tanstack/react-query";
import { useTMDB } from "@movienighthq/tmdb/react";
import type { Movie } from "@/constant/types";
import { getCategoryInfo } from "@/lib/categoryConfig";

interface CategoryResponse {
  results?: Movie[];
  total_pages?: number;
}

function parseEndpoint(endpoint: string, page: number) {
  const [rawPath, rawQuery] = endpoint.split("?");
  const path = rawPath.startsWith("/") ? rawPath : `/${rawPath}`;
  const query: Record<string, string | number> = { page };

  if (rawQuery) {
    new URLSearchParams(rawQuery).forEach((value, key) => {
      query[key] = value;
    });
  }

  return { path, query };
}

export function useCategoryCatalog(
  slug: string,
  mediaType: "movie" | "tv",
  page: number,
) {
  const tmdb = useTMDB();
  const { endpoint, title } = getCategoryInfo(slug, mediaType);

  const query = useQuery({
    queryKey: ["tmdb", "category", endpoint, page],
    queryFn: () => {
      const { path, query: reqQuery } = parseEndpoint(endpoint, page);
      return tmdb.request<CategoryResponse>({
        method: "GET",
        path,
        access: "public",
        query: reqQuery,
        supportsLanguage: true,
        supportsRegion: true,
      });
    },
    enabled: Boolean(endpoint),
    staleTime: 1000 * 60 * 5,
  });

  return {
    title: title || "Movies",
    movies: query.data?.results ?? [],
    totalPages: Math.min(query.data?.total_pages ?? 1, 500),
    loading: query.isLoading,
  };
}
