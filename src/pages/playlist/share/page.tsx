import { Link, useParams } from "react-router-dom";
import PlaylistDetailView from "@/components/ui/PlaylistDetailView";
import { useSharedPlaylist } from "@/hooks/usePlaylistsData";
import { routes } from "@/lib/routes";

export default function PlaylistSharePage() {
  const { token = "" } = useParams<{ token: string }>();
  const { data: playlist, isLoading, error } = useSharedPlaylist(token);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-3">
        <div className="w-10 h-10 border-4 border-t-red-600 border-neutral-850 rounded-full animate-spin" />
        <p className="text-sm text-neutral-400">Loading shared playlist...</p>
      </div>
    );
  }

  if (error || !playlist) {
    const message = !token
      ? "Invalid or missing share token."
      : error instanceof Error
        ? error.message
        : "Failed to load playlist.";

    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-center max-w-md mx-auto space-y-4">
        <h2
          className="text-2xl font-bold text-red-500 uppercase tracking-widest"
          style={{ fontFamily: "var(--font-bebas)" }}
        >
          Access Restricted
        </h2>
        <p className="text-sm text-neutral-400 leading-relaxed">
          {message === "Unauthorized"
            ? "This is a private playlist. Shared links are only valid for public or unlisted collections."
            : message}
        </p>
        <Link
          to={routes.playlists()}
          className="px-5 py-2.5 bg-neutral-900 border border-neutral-800 hover:border-red-600/50 text-white rounded-lg transition cursor-pointer"
        >
          Back to Playlists
        </Link>
      </div>
    );
  }

  return <PlaylistDetailView playlist={playlist} />;
}
