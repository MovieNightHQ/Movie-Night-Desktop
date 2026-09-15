"use client";

import { useSearchParams } from "next/navigation";
import Image from "next/image";
import { useEffect, useState } from "react";
import { StreamSource, TvDetail } from "@/constant/types";
import LoadingModel from "@/components/models/LoadingModel";
import Link from "next/link";
import { generateServerAvatar } from "@/lib/generateMovieAvatar";
import { StreamButtonSkeleton } from "@/components/ui/Skeleton";
import { decodeId } from "@/lib/hash";
import BackButton from "@/components/ui/BackButton";
import { fetchTvDetails } from "@/lib/services/tmdb";
import { fetchWatchServer } from "@/lib/services/watchServer";

const getStreamUrl = (
  templateUrl: string,
  id: string,
  season: string,
  episode: string,
) => {
  if (!templateUrl) return "";
  if (templateUrl.includes("{id}")) {
    return templateUrl
      .replace(/{id}/g, id)
      .replace(/{s}/g, season)
      .replace(/{e}/g, episode);
  }
  return `${templateUrl}${id}/${season}/${episode}`;
};

export default function TvPlayerPage() {
  const searchParams = useSearchParams();
  const encodedId = searchParams.get("id") || "";
  const initialSeason = searchParams.get("season") || "1";
  const initialEpisode = searchParams.get("ep") || "1";

  const id = decodeId(encodedId);

  const [movie, setMovie] = useState<TvDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [streamsLoading, setStreamsLoading] = useState(true);
  const [activeSource, setActiveSource] = useState<string | null>(null);
  const [streamApi, setStreamApi] = useState<StreamSource[]>([]);
  const [currentSeason, setCurrentSeason] = useState(initialSeason);
  const [currentEpisode, setCurrentEpisode] = useState(initialEpisode);

  const embedUrl = activeSource
    ? getStreamUrl(activeSource, id || "", currentSeason, currentEpisode)
    : null;

  useEffect(() => {
    async function fetchStreams() {
      if (!id) return;
      setStreamsLoading(true);
      try {
        const data = await fetchWatchServer("tv");

        if (Array.isArray(data) && data.length > 0) {
          setStreamApi(data as StreamSource[]);
          setActiveSource((data[0] as any).full_url_tv || null);
        }
      } catch (err) {
        console.error("Error fetching stream URLs:", err);
      }
      setStreamsLoading(false);
    }
    fetchStreams();
  }, [id]);

  useEffect(() => {
    async function loadContent() {
      if (!id) return;
      setLoading(true);
      try {
        const data = await fetchTvDetails(id);
        setMovie(data);
      } catch (err) {
        console.error("Failed to fetch content details:", err);
      } finally {
        setLoading(false);
      }
    }
    loadContent();
  }, [id]);

  const handleSeasonChange = (newSeason: string) => {
    setCurrentSeason(newSeason);
    setCurrentEpisode("1");
  };

  const handleEpisodeChange = (newEpisode: string) => {
    setCurrentEpisode(newEpisode);
  };

  if (loading) {
    return <LoadingModel message="Loading Player" />;
  }

  const title = movie?.name || "Unknown Content";

  if (!movie) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center text-white">
        Content not found
        <Link href="/" className="text-red-500 hover:underline mt-4">
          Back to Home
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-black min-h-screen px-4 sm:px-6 lg:px-8 py-5 pb-12">
      <div className="w-full max-w-6xl mx-auto space-y-4">
        <BackButton label="Back to series" />

        <div>
          <p className="text-[11px] font-bold tracking-[0.22em] uppercase text-red-500 mb-1">
            Now playing
          </p>
          <h1 className="text-2xl md:text-4xl text-white leading-tight">
            {title}{" "}
            <span className="text-neutral-400">
              S{currentSeason} E{currentEpisode}
            </span>
          </h1>
        </div>

        <div className="relative w-full aspect-video bg-neutral-950 rounded-xl overflow-hidden ring-1 ring-white/10">
          {embedUrl ? (
            <iframe
              src={embedUrl}
              className="w-full h-full"
              allowFullScreen
              title={`Watch ${title}`}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-neutral-500">
              <p>{streamsLoading ? "Loading sources..." : "No stream available."}</p>
            </div>
          )}
        </div>

        <div>
          <p className="text-neutral-400 text-sm mb-3">
            Switch sources if playback fails.
          </p>
          <div className="flex flex-wrap gap-2">
            {streamsLoading ? (
              [...Array(4)].map((_, i) => <StreamButtonSkeleton key={i} />)
            ) : streamApi.length ? (
              streamApi.map((source, index) => (
                <button
                  key={source.id || index}
                  onClick={() => setActiveSource(source.full_url_tv || null)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg font-medium text-sm transition-colors cursor-pointer ${
                    activeSource === source.full_url_tv
                      ? "bg-red-600 text-white"
                      : "bg-neutral-800 text-neutral-300 hover:bg-neutral-700"
                  }`}
                >
                  <Image
                    src={generateServerAvatar(
                      source.name || `Stream ${index + 1}`,
                    )}
                    alt=""
                    width={22}
                    height={22}
                    className="rounded-full"
                  />
                  {source.name || `Stream ${index + 1}`}
                </button>
              ))
            ) : (
              <p className="text-neutral-500 text-sm">No sources found.</p>
            )}
          </div>
        </div>

        {movie?.seasons && movie.seasons.length > 0 ? (
          <div className="mt-4 rounded-2xl bg-neutral-950 ring-1 ring-white/10 p-4 md:p-6">
            <div className="flex flex-col md:flex-row gap-3 md:items-center justify-between mb-4">
              <h2 className="text-xl md:text-2xl text-white">Episodes</h2>
              <select
                aria-label="Select season"
                value={currentSeason}
                onChange={(e) => handleSeasonChange(e.target.value)}
                className="bg-neutral-800 text-white px-4 py-2 rounded-lg border border-neutral-700 outline-none focus:ring-2 focus:ring-red-600 min-w-[160px] cursor-pointer"
              >
                {movie.seasons
                  .filter((s) => s.season_number > 0)
                  .map((s) => (
                    <option key={s.id} value={s.season_number}>
                      {s.name || `Season ${s.season_number}`}
                    </option>
                  ))}
              </select>
            </div>

            <div className="flex gap-2 overflow-x-auto scrollbar-hide py-1">
              {Array.from({
                length:
                  movie.seasons.find(
                    (s) => s.season_number.toString() === currentSeason,
                  )?.episode_count || 0,
              }).map((_, i) => {
                const epNum = (i + 1).toString();
                const isCurrentEp = epNum === currentEpisode;

                return (
                  <button
                    key={i}
                    onClick={() => handleEpisodeChange(epNum)}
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
      </div>
    </div>
  );
}
