import { useMemo, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { CgPlayList } from "react-icons/cg";
import {
  FaArrowRight,
  FaClock,
  FaGlobe,
  FaKey,
  FaSearch,
  FaTimes,
} from "react-icons/fa";
import PlaylistCard from "@/components/cards/PlaylistCard";
import { usePublicPlaylists } from "@/hooks/usePlaylistsData";
import { routes } from "@/lib/routes";
import { showToast } from "@/lib/toast";

function extractShareToken(rawInput: string): string | null {
  const input = rawInput.trim();
  if (!input) return null;

  const shareMatch = input.match(/\/playlist\/share\/([^/?#\s]+)/i);
  if (shareMatch?.[1]) {
    return shareMatch[1];
  }

  if (/^https?:\/\//i.test(input) || input.includes("/")) {
    return null;
  }

  return input;
}

export default function PublicPlaylistsPage() {
  const navigate = useNavigate();
  const { data: playlists = [], isLoading: loading } = usePublicPlaylists();
  const [search, setSearch] = useState("");
  const [showShareInput, setShowShareInput] = useState(false);
  const [shareInput, setShareInput] = useState("");

  const filteredPlaylists = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return playlists;
    return (playlists as any[]).filter(
      (p) =>
        (p.name || "").toLowerCase().includes(q) ||
        (p.description || "").toLowerCase().includes(q),
    );
  }, [playlists, search]);

  const handleOpenShared = (e: FormEvent) => {
    e.preventDefault();
    const token = extractShareToken(shareInput);
    if (!token) {
      showToast.error("Enter a valid playlist share token.");
      return;
    }
    navigate(routes.playlistShare(token));
  };

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] p-6 md:p-8 backdrop-blur-2xl">
        <div
          className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full blur-[130px] opacity-20"
          style={{ backgroundColor: "var(--accent-color)" }}
        />
        <div
          className="absolute inset-x-0 top-0 h-1"
          style={{
            background:
              "linear-gradient(90deg, var(--accent-color), transparent)",
          }}
        />

        <div className="relative z-10 flex flex-col xl:flex-row xl:items-end justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <div
              className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-black/50 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-neutral-300"
              style={{ fontFamily: "var(--font-roboto), sans-serif" }}
            >
              <FaGlobe size={11} style={{ color: "var(--accent-color)" }} />
              <span>Community Collections</span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-bold uppercase tracking-wide text-white leading-none">
              Public Playlists
            </h1>

            <p
              className="text-xs sm:text-sm text-neutral-400 leading-relaxed"
              style={{ fontFamily: "var(--font-roboto), sans-serif" }}
            >
              Discover curated movie &amp; TV collections shared by the
              community, or enter a share token to open a playlist directly.
            </p>
          </div>

          <div
            className="flex flex-wrap items-center gap-2.5 shrink-0"
            style={{ fontFamily: "var(--font-roboto), sans-serif" }}
          >
            <button
              type="button"
              onClick={() => setShowShareInput((prev) => !prev)}
              className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold text-white transition-opacity hover:opacity-90 cursor-pointer"
              style={{
                backgroundColor: "var(--accent-color)",
                boxShadow: "0 4px 16px var(--accent-glow)",
              }}
            >
              <FaKey size={11} />
              <span>{showShareInput ? "Close" : "Open by Token"}</span>
            </button>
          </div>
        </div>

        {/* Open Shared Token Drawer */}
        {showShareInput && (
          <form
            onSubmit={handleOpenShared}
            className="relative z-10 mt-5 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 rounded-2xl border border-white/12 bg-black/50 p-3 backdrop-blur-xl"
            style={{ fontFamily: "var(--font-roboto), sans-serif" }}
          >
            <div className="flex items-center gap-2.5 flex-1 min-w-0">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5">
                <CgPlayList size={18} style={{ color: "var(--accent-color)" }} />
              </span>
              <input
                type="text"
                autoFocus
                value={shareInput}
                onChange={(e) => setShareInput(e.target.value)}
                placeholder="Enter playlist share token..."
                className="flex-1 min-w-0 bg-transparent text-xs sm:text-sm text-white placeholder-neutral-500 outline-none"
              />
            </div>
            <div className="flex items-center gap-2 justify-end shrink-0">
              <button
                type="button"
                onClick={() => {
                  setShareInput("");
                  setShowShareInput(false);
                }}
                className="rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-xs font-semibold text-neutral-300 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!shareInput.trim()}
                className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-45 cursor-pointer"
                style={{
                  backgroundColor: "var(--accent-color)",
                  boxShadow: "0 4px 14px var(--accent-glow)",
                }}
              >
                <span>Open</span>
                <FaArrowRight size={10} />
              </button>
            </div>
          </form>
        )}
      </section>

      {/* Collections Container */}
      <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span
              className="h-5 w-1 rounded-full"
              style={{ backgroundColor: "var(--accent-color)" }}
            />
            <h2 className="text-xl font-bold uppercase tracking-wider text-white">
              All Collections ({filteredPlaylists.length})
            </h2>
          </div>

          <div
            className="relative w-full sm:w-72"
            style={{ fontFamily: "var(--font-roboto), sans-serif" }}
          >
            <FaSearch
              size={12}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search public playlists..."
              className="w-full rounded-xl border border-white/10 bg-black/40 pl-8 pr-8 py-2 text-xs text-white placeholder-neutral-500 outline-none transition-colors focus:border-white/30"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white cursor-pointer"
              >
                <FaTimes size={11} />
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="h-44 rounded-2xl border border-white/10 bg-white/[0.03] p-5 animate-pulse flex flex-col justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="h-11 w-11 rounded-xl bg-white/[0.06]" />
                  <div className="h-4 w-28 rounded bg-white/[0.06]" />
                </div>
                <div className="space-y-2">
                  <div className="h-5 w-2/3 rounded bg-white/[0.06]" />
                  <div className="h-3 w-full rounded bg-white/[0.04]" />
                </div>
                <div className="h-3 w-1/3 rounded bg-white/[0.04]" />
              </div>
            ))}
          </div>
        ) : playlists.length === 0 ? (
          <div
            className="flex flex-col items-center justify-center rounded-xl border border-dashed border-white/10 bg-white/[0.02] py-20 text-neutral-500"
            style={{ fontFamily: "var(--font-roboto), sans-serif" }}
          >
            <FaClock className="text-4xl mb-3 opacity-50" />
            <p className="font-semibold text-neutral-300">
              No public playlists found.
            </p>
            <p className="text-xs text-neutral-500 mt-1">
              Check back later or open a shared playlist link above.
            </p>
          </div>
        ) : filteredPlaylists.length === 0 ? (
          <div
            className="flex flex-col items-center justify-center rounded-xl border border-dashed border-white/10 bg-white/[0.02] py-16 text-neutral-500"
            style={{ fontFamily: "var(--font-roboto), sans-serif" }}
          >
            <p className="text-sm font-medium text-neutral-300">
              No playlists match &quot;{search}&quot;
            </p>
            <button
              type="button"
              onClick={() => setSearch("")}
              className="mt-3 rounded-xl border border-white/15 bg-white/[0.05] px-4 py-1.5 text-xs font-semibold text-white hover:bg-white/10 cursor-pointer"
            >
              Clear Search
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredPlaylists.map((playlist: any) => (
              <PlaylistCard key={playlist.id} {...playlist} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
