import { useQuery } from "@tanstack/react-query";
import {
  fetchNewBookmarks,
  fetchStatusCount,
  fetchUserBookmarks,
} from "@/services/bookmarkService";

export function useDashboardOverview() {
  return useQuery({
    queryKey: ["dashboard-overview"],
    queryFn: async () => {
      const [status, newBookmarks] = await Promise.all([
        fetchStatusCount(),
        fetchNewBookmarks(),
      ]);
      return {
        status: status || {},
        newBookmarks: newBookmarks || [],
      };
    },
    staleTime: 1000 * 60 * 2,
  });
}

export function useUserBookmarks() {
  return useQuery({
    queryKey: ["user-bookmarks"],
    queryFn: async () => {
      const data = await fetchUserBookmarks();
      return data || [];
    },
    staleTime: 1000 * 60 * 2,
  });
}
