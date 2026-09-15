"use client";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import PlaylistDetailView from "@/components/ui/PlaylistDetailView";
import { getPlaylistByToken } from "@/lib/services/PlaylistManger";

export default function PlaylistSharePage() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";

  const [playlist, setPlaylist] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPlaylist = async () => {
      setLoading(true);
      setError(null);
      try {
        const data: any = await getPlaylistByToken(token);
        if (data && !data.error) {
          setPlaylist(data);
        } else {
          setError(data?.error || "Failed to load playlist.");
        }
      } catch (err) {
        console.error("Error loading playlist:", err);
        setError("An unexpected error occurred while loading the shared playlist.");
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchPlaylist();
    } else {
      setLoading(false);
      setError("Invalid or missing share token.");
    }
  }, [token]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-3">
        <div className="w-10 h-10 border-4 border-t-red-600 border-neutral-850 rounded-full animate-spin" />
        <p className="text-sm text-neutral-400">Loading shared playlist...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-center max-w-md mx-auto space-y-4">
        <h2 className="text-2xl font-bold text-red-500 uppercase tracking-widest" style={{ fontFamily: "var(--font-bebas)" }}>
          Access Restricted
        </h2>
        <p className="text-sm text-neutral-400 leading-relaxed">
          {error === "Unauthorized"
            ? "This is a private playlist. Shared links are only valid for public or unlisted collections."
            : error}
        </p>
        <a
          href="/playlist"
          className="px-5 py-2.5 bg-neutral-900 border border-neutral-800 hover:border-red-600/50 text-white rounded-lg transition cursor-pointer"
        >
          Back to Playlists
        </a>
      </div>
    );
  }

  return playlist ? <PlaylistDetailView playlist={playlist} /> : null;
}
