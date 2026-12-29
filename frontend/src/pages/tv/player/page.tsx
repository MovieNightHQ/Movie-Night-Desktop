import { useEffect, useRef, useState } from "react";
import { FaCheck, FaChevronLeft, FaChevronRight } from "react-icons/fa6";
import { HiOutlineChevronDown } from "react-icons/hi2";
import { useParams } from "react-router-dom";
import { PlayerPageSkeleton } from "@/components/player/PlayerPageSkeleton";
import StreamPlayerLayout from "@/components/player/StreamPlayerLayout";
import NotFoundMessage from "@/components/ui/NotFoundMessage";
import { useTvDetails } from "@/hooks/useTvDetails";
import { useTvSeasonDetails } from "@/hooks/useTvSeasonDetails";
import { useWatchServers } from "@/hooks/useWatchServers";
import { decodeId } from "@/lib/hash";

function buildTvStreamUrl(
  templateUrl: string,
  id: string,
  season: string,
  episode: string,
) {
  if (!templateUrl) return "";
  if (templateUrl.includes("{id}")) {
    return templateUrl
      .replace(/{id}/g, id)
      .replace(/{s}/g, season)
      .replace(/{e}/g, episode);
  }
  return `${templateUrl}${id}/${season}/${episode}`;
}

type OpenDropdown = "season" | "episode" | null;

export default function TvPlayerPage() {
  const {
    id: encodedId = "",
    season: initialSeason = "1",
    ep: initialEpisode = "1",
  } = useParams<{ id: string; season?: string; ep?: string }>();
  const id = decodeId(encodedId);

  const { tv, loading } = useTvDetails(id);
  const { sources, loading: streamsLoading } = useWatchServers(
    "tv",
    Boolean(id),
  );

  const [activeSource, setActiveSource] = useState<string | null>(null);
  const [currentSeason, setCurrentSeason] = useState(initialSeason);
  const [currentEpisode, setCurrentEpisode] = useState(initialEpisode);
  const [openMenu, setOpenMenu] = useState<OpenDropdown>(null);
  const menusRef = useRef<HTMLDivElement>(null);

  const { season: seasonDetails } = useTvSeasonDetails(id, currentSeason);

  useEffect(() => {
    if (!activeSource && sources.length > 0 && sources[0].full_url_tv) {
      setActiveSource(sources[0].full_url_tv);
    }
  }, [sources, activeSource]);

  useEffect(() => {
    if (!openMenu) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (menusRef.current && !menusRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenMenu(null);
    };
    window.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [openMenu]);

  if (loading) {
    return <PlayerPageSkeleton />;
  }

  if (!id || !tv) {
    return <NotFoundMessage message="Content not found" />;
  }

  const embedUrl = activeSource
    ? buildTvStreamUrl(activeSource, id, currentSeason, currentEpisode)
    : null;

  const seasons = (tv.seasons ?? []).filter((s) => s.season_number > 0);
  const activeSeasonData = seasons.find(
    (s) => String(s.season_number) === currentSeason,
  );
  const episodesFromDetails = seasonDetails?.episodes ?? [];
  const episodeCount =
    episodesFromDetails.length || activeSeasonData?.episode_count || 0;
  const epNumeric = Number(currentEpisode) || 1;
  const canPrev = epNumeric > 1;
  const canNext = episodeCount > 0 && epNumeric < episodeCount;

  return (
    <StreamPlayerLayout
      title={tv.name || "Unknown Content"}
      subtitle={`S${currentSeason} • E${currentEpisode}`}
      tmdbId={id}
      mediaType="tv"
      season={Number(currentSeason) || 1}
      episode={Number(currentEpisode) || 1}
      backLabel="Back to series"
      embedUrl={embedUrl}
      sources={sources}
      streamsLoading={streamsLoading}
      isSourceActive={(source) =>
        Boolean(source.full_url_tv && activeSource === source.full_url_tv)
      }
      onSelectSource={(source) => setActiveSource(source.full_url_tv || null)}
      headerActions={
        <div ref={menusRef} className="flex flex-wrap items-center gap-2 shrink-0">
          {episodeCount > 1 && (
            <>
              <button
                type="button"
                disabled={!canPrev}
                onClick={() => setCurrentEpisode(String(epNumeric - 1))}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-neutral-200 hover:bg-white/15 hover:text-white transition-colors disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
              >
                <FaChevronLeft size={11} />
                Prev
              </button>
              <button
                type="button"
                disabled={!canNext}
                onClick={() => setCurrentEpisode(String(epNumeric + 1))}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-neutral-200 hover:bg-white/15 hover:text-white transition-colors disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
              >
                Next
                <FaChevronRight size={11} />
              </button>
            </>
          )}

          {/* Season Dropdown */}
          {seasons.length > 0 && (
            <div className="relative z-30">
              <button
                type="button"
                onClick={() =>
                  setOpenMenu((prev) => (prev === "season" ? null : "season"))
                }
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/8 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur-md transition-colors hover:border-white/25 hover:bg-white/12 cursor-pointer"
              >
                <span>
                  {activeSeasonData?.name || `Season ${currentSeason}`}
                </span>
                <HiOutlineChevronDown
                  size={13}
                  className={`text-neutral-400 transition-transform duration-200 ${
                    openMenu === "season" ? "rotate-180" : ""
                  }`}
                />
              </button>

              {openMenu === "season" && (
                <div className="absolute right-0 top-full mt-2 w-56 rounded-2xl border border-white/15 bg-neutral-950/95 p-2 shadow-2xl backdrop-blur-2xl">
                  <p className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-neutral-500">
                    Seasons ({seasons.length})
                  </p>
                  <div className="max-h-72 overflow-y-auto space-y-1 custom-scrollbar">
                    {seasons.map((s) => {
                      const sNum = String(s.season_number);
                      const active = sNum === currentSeason;
                      return (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => {
                            setCurrentSeason(sNum);
                            setCurrentEpisode("1");
                            setOpenMenu(null);
                          }}
                          className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold transition-colors cursor-pointer ${
                            active
                              ? "bg-white/12 text-white"
                              : "text-neutral-300 hover:bg-white/8 hover:text-white"
                          }`}
                        >
                          <span className="truncate">
                            {s.name || `Season ${s.season_number}`}
                          </span>
                          {active && (
                            <FaCheck
                              size={11}
                              style={{ color: "var(--accent-color)" }}
                              className="shrink-0"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Episode Dropdown */}
          {episodeCount > 0 && (
            <div className="relative z-30">
              <button
                type="button"
                onClick={() =>
                  setOpenMenu((prev) => (prev === "episode" ? null : "episode"))
                }
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/8 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur-md transition-colors hover:border-white/25 hover:bg-white/12 cursor-pointer"
              >
                <span>EP {currentEpisode}</span>
                <HiOutlineChevronDown
                  size={13}
                  className={`text-neutral-400 transition-transform duration-200 ${
                    openMenu === "episode" ? "rotate-180" : ""
                  }`}
                />
              </button>

              {openMenu === "episode" && (
                <div className="absolute right-0 top-full mt-2 w-72 rounded-2xl border border-white/15 bg-neutral-950/95 p-2 shadow-2xl backdrop-blur-2xl">
                  <p className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-neutral-500">
                    Episodes ({episodeCount})
                  </p>
                  <div className="max-h-72 overflow-y-auto space-y-1 custom-scrollbar">
                    {Array.from({ length: episodeCount }).map((_, i) => {
                      const epNum = String(i + 1);
                      const epInfo = episodesFromDetails[i];
                      const active = epNum === currentEpisode;
                      return (
                        <button
                          key={epNum}
                          type="button"
                          onClick={() => {
                            setCurrentEpisode(epNum);
                            setOpenMenu(null);
                          }}
                          className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold transition-colors cursor-pointer ${
                            active
                              ? "bg-white/12 text-white"
                              : "text-neutral-300 hover:bg-white/8 hover:text-white"
                          }`}
                        >
                          <span className="truncate">
                            <span className="text-neutral-400 mr-1.5">
                              E{epNum}
                            </span>
                            {epInfo?.name || `Episode ${epNum}`}
                          </span>
                          {active && (
                            <FaCheck
                              size={11}
                              style={{ color: "var(--accent-color)" }}
                              className="shrink-0"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      }
    />
  );
}
