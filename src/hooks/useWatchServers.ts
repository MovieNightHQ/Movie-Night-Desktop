import { useQuery } from "@tanstack/react-query";
import type { StreamSource } from "@/constant/types";
import { fetchWatchServer } from "@/services/watchServerService";

export function useWatchServers(type: "movie" | "tv", enabled = true) {
  const query = useQuery({
    queryKey: ["watch-servers", type],
    queryFn: async () => {
      const data = await fetchWatchServer(type);
      return (Array.isArray(data) ? data : []) as StreamSource[];
    },
    enabled,
    staleTime: 1000 * 60 * 10,
  });

  return {
    sources: query.data ?? [],
    loading: query.isLoading,
  };
}
