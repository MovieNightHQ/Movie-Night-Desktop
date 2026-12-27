import { FaClock, FaGlobe } from "react-icons/fa";
import PlaylistCard from "@/components/cards/PlaylistCard";
import { usePublicPlaylists } from "@/hooks/usePlaylistsData";

export default function PublicPlaylistsPage() {
  const { data: playlists = [], isLoading: loading } = usePublicPlaylists();

  return (
    <div className="space-y-8 min-h-screen">
      <div className="flex items-center gap-3 border-b border-neutral-800 pb-4">
        <div className="flex items-center justify-center w-12 h-12 rounded-2xl bg-emerald-605/10 border border-emerald-500/20 shadow-[0_0_15px_rgba(16,185,129,0.1)]">
          <FaGlobe className="text-emerald-500 text-xl" />
        </div>
        <div>
          <h1
            className="text-3xl font-bold tracking-widest uppercase"
            style={{ fontFamily: "var(--font-bebas)" }}
          >
            Public Playlists
          </h1>
          <p className="text-sm text-neutral-400">
            Browse collection lists created by movie enthusiasts
          </p>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="relative w-full h-36 md:h-40 rounded-xl overflow-hidden bg-neutral-900/50 border border-neutral-800 animate-pulse flex p-3 gap-4"
            >
              <div className="relative h-full aspect-2/3 shrink-0 rounded-lg bg-neutral-800/80" />
              <div className="flex flex-col flex-1 justify-center gap-3">
                <div className="w-12 h-3 bg-neutral-800/80 rounded" />
                <div className="w-2/3 h-5 bg-neutral-800/80 rounded" />
                <div className="space-y-2 mt-2">
                  <div className="w-full h-2 bg-neutral-800/50 rounded" />
                  <div className="w-5/6 h-2 bg-neutral-800/50 rounded" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : playlists.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-neutral-500 border border-dashed border-neutral-800 rounded-2xl">
          <FaClock className="text-4xl mb-3 opacity-50" />
          <p className="font-semibold">No public playlists found.</p>
          <p className="text-xs text-neutral-500 mt-1">
            Check back later or create one!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {playlists.map((playlist: any) => (
            <PlaylistCard key={playlist.id} {...playlist} />
          ))}
        </div>
      )}
    </div>
  );
}
