import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import LoadingModel from "@/components/modals/LoadingModel";
import StreamPlayerLayout from "@/components/player/StreamPlayerLayout";
import NotFoundMessage from "@/components/ui/NotFoundMessage";
import { useTvDetails } from "@/hooks/useTvDetails";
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

  useEffect(() => {
    if (!activeSource && sources.length > 0 && sources[0].full_url_tv) {
      setActiveSource(sources[0].full_url_tv);
    }
  }, [sources, activeSource]);

  if (loading) {
    return <LoadingModel message="Loading Player" />;
  }

  if (!id || !tv) {
    return <NotFoundMessage message="Content not found" />;
  }

  const embedUrl = activeSource
    ? buildTvStreamUrl(activeSource, id, currentSeason, currentEpisode)
    : null;

  const activeSeasonData = tv.seasons?.find(
    (s) => String(s.season_number) === currentSeason,
  );
  const episodeCount = activeSeasonData?.episode_count ?? 0;

  return (
    <StreamPlayerLayout
      title={tv.name || "Unknown Content"}
      subtitle={`S${currentSeason} E${currentEpisode}`}
      backLabel="Back to series"
      embedUrl={embedUrl}
      sources={sources}
      streamsLoading={streamsLoading}
      isSourceActive={(source) =>
        Boolean(source.full_url_tv && activeSource === source.full_url_tv)
      }
      onSelectSource={(source) => setActiveSource(source.full_url_tv || null)}
    >
      {tv.seasons && tv.seasons.length > 0 ? (
        <div className="mt-4 rounded-2xl bg-neutral-950 ring-1 ring-white/10 p-4 md:p-6">
          <div className="flex flex-col md:flex-row gap-3 md:items-center justify-between mb-4">
            <h2 className="text-xl md:text-2xl text-white">Episodes</h2>
            <select
              aria-label="Select season"
              value={currentSeason}
              onChange={(e) => {
                setCurrentSeason(e.target.value);
                setCurrentEpisode("1");
              }}
              className="bg-neutral-800 text-white px-4 py-2 rounded-lg border border-neutral-700 outline-none focus:ring-2 focus:ring-red-600 min-w-[160px] cursor-pointer"
            >
              {tv.seasons
                .filter((s) => s.season_number > 0)
                .map((s) => (
                  <option key={s.id} value={s.season_number}>
                    {s.name || `Season ${s.season_number}`}
                  </option>
                ))}
            </select>
          </div>

          <div className="flex gap-2 overflow-x-auto scrollbar-hide py-1">
            {Array.from({ length: episodeCount }).map((_, i) => {
              const epNum = String(i + 1);
              const isCurrentEp = epNum === currentEpisode;

              return (
                <button
                  type="button"
                  key={epNum}
                  onClick={() => setCurrentEpisode(epNum)}
                  className={`shrink-0 w-14 h-14 rounded-lg text-sm font-semibold cursor-pointer ${
                    isCurrentEp
                      ? "bg-red-600 text-white"
                      : "bg-neutral-800 text-neutral-400 hover:bg-neutral-700 hover:text-white"
                  }`}
                >
                  {epNum}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}
    </StreamPlayerLayout>
  );
}
