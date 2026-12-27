import { useQuery } from "@tanstack/react-query";
import { useTMDB } from "@movienighthq/tmdb/react";
import type { Movie } from "@/constant/types";

interface PaginatedMoviesResponse {
  results?: Movie[];
}

function parseEndpoint(endpoint: string) {
  const [rawPath, rawQuery] = endpoint.split("?");
  const path = rawPath.startsWith("/") ? rawPath : `/${rawPath}`;
  const query: Record<string, string | number> = { page: 1 };

  if (rawQuery) {
    const params = new URLSearchParams(rawQuery);
    params.forEach((value, key) => {
      query[key] = value;
    });
  }

  return { path, query };
}

export function useSectionMovies(endpoint: string) {
  const tmdb = useTMDB();

  return useQuery({
    queryKey: ["tmdb", "section", endpoint],
    queryFn: async () => {
      const { path, query } = parseEndpoint(endpoint);
      const data = await tmdb.request<PaginatedMoviesResponse>({
        method: "GET",
        path,
        access: "public",
        query,
        supportsLanguage: true,
        supportsRegion: true,
      });
      return data.results ?? [];
    },
    staleTime: 1000 * 60 * 10,
  });
}
