import { Link, useParams } from "react-router-dom";
import PlaylistDetailView from "@/components/ui/PlaylistDetailView";
import { useSharedPlaylist } from "@/hooks/usePlaylistsData";
import { routes } from "@/lib/routes";

export default function PlaylistSharePage() {
  const { token = "" } = useParams<{ token: string }>();
  const { data: playlist, isLoading, error } = useSharedPlaylist(token);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[380px] gap-3 rounded-2xl border border-white/10 bg-white/[0.03]">
        <div
          className="h-9 w-9 animate-spin rounded-full border-2 border-white/15"
          style={{ borderTopColor: "var(--accent-color)" }}
        />
        <p
          className="text-xs text-neutral-400"
          style={{ fontFamily: "var(--font-roboto), sans-serif" }}
        >
          Loading shared playlist...
        </p>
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
      <div
        className="mx-auto flex max-w-md flex-col items-center justify-center space-y-4 rounded-2xl border border-white/10 bg-white/[0.03] px-6 py-16 text-center"
        style={{ fontFamily: "var(--font-roboto), sans-serif" }}
      >
        <h2
          className="text-xl font-bold uppercase tracking-wider"
          style={{ color: "var(--accent-color)" }}
        >
          Access Restricted
        </h2>
        <p className="text-sm leading-relaxed text-neutral-400">
          {message === "Unauthorized"
            ? "This is a private playlist. Shared links are only valid for public or unlisted collections."
            : message}
        </p>
        <Link
          to={routes.playlists()}
          className="rounded-xl border border-white/10 bg-white/[0.05] px-5 py-2.5 text-xs font-semibold text-white transition hover:border-white/25 hover:bg-white/10"
        >
          Back to Playlists
        </Link>
      </div>
    );
  }

  return <PlaylistDetailView playlist={playlist} />;
}
