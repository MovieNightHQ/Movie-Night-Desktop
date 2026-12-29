import { movieNightSupabase } from "@/lib/movienightSupabase";

export const {
  getMyPlaylists,
  createPlaylists,
  getPlaylistById,
  deletePlaylistById,
  updatePlaylistById,
  addMovieToWatchlist,
  deleteMovieFromPlaylist,
  getPublicPlaylists,
  getPlaylistBySlug,
  getPlaylistByToken,
} = movieNightSupabase.playlists;
