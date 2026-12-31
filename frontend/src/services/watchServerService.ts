import { movieNightSupabase } from "@/lib/movienightSupabase";

export const fetchWatchServer = (type: "movie" | "tv") =>
  movieNightSupabase.watchServers.fetchWatchServer(type);
