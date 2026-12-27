import { useQuery } from "@tanstack/react-query";
import {
  getMyPlaylists,
  getPlaylistById,
  getPlaylistByToken,
  getPublicPlaylists,
} from "@/services/playlistService";

export function useMyPlaylists() {
  return useQuery({
    queryKey: ["my-playlists"],
    queryFn: async () => (await getMyPlaylists()) || [],
    staleTime: 1000 * 60 * 2,
  });
}

export function usePublicPlaylists() {
  return useQuery({
    queryKey: ["public-playlists"],
    queryFn: async () => (await getPublicPlaylists()) || [],
    staleTime: 1000 * 60 * 5,
  });
}

export function usePlaylistDetail(id?: string) {
  return useQuery({
    queryKey: ["playlist-detail", id],
    queryFn: async () => {
      const data: any = await getPlaylistById(id!);
      if (!data || data.error) {
        throw new Error(data?.error || "Failed to load playlist.");
      }
      return data;
    },
    enabled: Boolean(id),
    retry: false,
  });
}

export function useSharedPlaylist(token?: string) {
  return useQuery({
    queryKey: ["shared-playlist", token],
    queryFn: async () => {
      const data: any = await getPlaylistByToken(token!);
      if (!data || data.error) {
        throw new Error(data?.error || "Failed to load playlist.");
      }
      return data;
    },
    enabled: Boolean(token),
    retry: false,
  });
}
