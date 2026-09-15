"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { FaPlay, FaStar, FaClock } from "react-icons/fa";
import { TvDetail, SeasonDetail, Episode } from "@/constant/types";
import generateMovieAvatar from "@/lib/generateMovieAvatar";
import { Ships, RatingStars } from "@/components/ships";
import CastRow from "@/components/layout/CastRow";
import DetailsSection from "@/components/layout/DetailsSection";
import { posterUrl, backdropUrl } from "@/constant/main";
import TrailerButtonModel from "@/components/models/TrailerButtonModel";
import formatDate from "@/lib/formatDate";
import BackButton from "@/components/ui/BackButton";
import LoadingModel from "@/components/models/LoadingModel";
import { decodeId } from "@/lib/hash";
import { fetchTvDetails, fetchTvSeasonDetails } from "@/lib/services/tmdb";

export default function SeasonPage() {
  const searchParams = useSearchParams();
  const encodedId = searchParams.get("id") || "";
  const seasonNum = searchParams.get("season") || "";
  const id = decodeId(encodedId);

  const [series, setSeries] = useState<TvDetail | null>(null);
  const [season, setSeason] = useState<SeasonDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!id || !seasonNum) {
      setNotFound(true);
      setLoading(false);
      return;
    }

    async function load() {
      setLoading(true);
      setNotFound(false);
      try {
        const tv = await fetchTvDetails(id!);
        if (!tv) {
          setNotFound(true);
          return;
        }

        const seasonData = await fetchTvSeasonDetails(id!, seasonNum);
        if (!seasonData) {
          setNotFound(true);
          return;
        }

        setSeries(tv);
        setSeason(seasonData);
      } catch (err) {
        console.error("Failed to load season:", err);
        setNotFound(true);
      } finally {
        setLoading(false);
      }
    }

    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [encodedId, seasonNum]);

  if (loading) {
    return <LoadingModel message="Loading season details..." />;
  }

  if (notFound || !series || !season) {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center">
        <p className="text-white text-xl">Season not found.</p>
        <Link href="/home" className="text-red-500 hover:underline mt-4">
          Back to Home
        </Link>
      </div>
    );
  }

  const imageSrc = season?.poster_path
    ? posterUrl + season.poster_path
    : generateMovieAvatar(season.name || "Unknown");

  const trailerKey =
    season?.videos?.results?.find(
      (v) => v.type === "Trailer" && v.site === "YouTube",
    )?.key || season?.videos?.results?.[0]?.key;

  const firstEpisode = season.episodes?.[0];
  const watchHref = firstEpisode
    ? `/tv/player?id=${encodedId}&season=${season.season_number}&ep=${firstEpisode.episode_number}`
    : null;

  const seriesHref = `/tv?id=${encodedId}`;

  return (
    <main className="min-h-screen bg-black text-white pb-10">
      <section className="relative min-h-[min(62vh,680px)]">
        <div className="absolute inset-0">
          {series.backdrop_path ? (
            <Image
              src={backdropUrl + series.backdrop_path}
              alt={series.name}
              fill
              className="object-cover object-center"
              priority
            />
          ) : null}
          <div className="absolute inset-0 bg-linear-to-r from-black via-black/80 to-black/25" />
          <div className="absolute inset-0 bg-linear-to-t from-black via-black/20 to-black/50" />
        </div>

        <div className="relative z-10 px-4 sm:px-6 lg:px-8 pt-5 pb-10">
          <div className="flex flex-wrap gap-2">
            <BackButton label="Back" />
            <Link
              href={seriesHref}
              className="inline-flex items-center px-4 py-2 rounded-xl bg-neutral-900/80 text-neutral-300 hover:text-white border border-neutral-800 hover:border-red-600/50 text-xs font-bold uppercase tracking-wider"
            >
              {series.name}
            </Link>
          </div>

          <div className="flex flex-col lg:flex-row gap-6 lg:gap-10 items-center lg:items-end mt-6 lg:mt-10">
            <div className="w-[180px] sm:w-[220px] lg:w-[240px] shrink-0">
              <div className="relative aspect-2/3 rounded-2xl overflow-hidden shadow-2xl ring-1 ring-white/10">
                <Image src={imageSrc} alt={season.name} fill className="object-cover" />
              </div>
            </div>

            <div className="flex-1 text-center lg:text-left max-w-3xl">
              <p className="text-[11px] md:text-xs font-bold tracking-[0.22em] uppercase text-red-500 mb-3">
                {series.name}
              </p>
              <h1 className="text-4xl sm:text-5xl md:text-6xl leading-[0.95] text-white mb-5">
                {season.name}
              </h1>

              <div className="flex flex-wrap gap-2 justify-center lg:justify-start mb-5">
                <Ships ship={formatDate(season.air_date)} />
                <Ships ship={`${season.episodes.length} episodes`} />
                {season.vote_average > 0 ? (
                  <Ships
                    ship={
                      <span className="flex items-center gap-2">
                        <span>{season.vote_average.toFixed(1)}/10</span>
                        <RatingStars rating={season.vote_average} />
                      </span>
                    }
                  />
                ) : null}
              </div>

              <p className="text-neutral-300 leading-relaxed text-sm md:text-base line-clamp-5 mb-6 max-w-2xl mx-auto lg:mx-0">
                {season.overview ||
                  `${season.name} of ${series.name} includes ${season.episodes.length} episodes.`}
              </p>

              <div className="flex flex-wrap gap-3 justify-center lg:justify-start">
                {watchHref ? (
                  <Link
                    href={watchHref}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-white text-black text-sm md:text-base font-bold rounded-lg hover:bg-neutral-200 transition-colors"
                  >
                    <FaPlay size={16} />
                    Watch season
                  </Link>
                ) : null}
                <TrailerButtonModel trailerKey={trailerKey} />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="px-4 sm:px-6 lg:px-8 py-6 md:py-8">
        <div className="flex items-center gap-3 mb-5">
          <span className="w-1 h-7 md:h-8 rounded-full bg-red-600 shadow-[0_0_12px_rgba(220,38,38,0.55)] shrink-0" />
          <h2 className="text-2xl md:text-3xl text-white tracking-wide">
            Episodes
          </h2>
        </div>

        <div className="flex flex-col gap-3">
          {season.episodes.map((episode: Episode) => (
            <Link
              href={`/tv/player?id=${encodedId}&season=${season.season_number}&ep=${episode.episode_number}`}
              key={episode.id}
              className="group bg-neutral-900/50 ring-1 ring-white/10 hover:ring-red-500/40 rounded-xl overflow-hidden hover:bg-neutral-900 transition-all flex flex-col md:flex-row"
            >
              <div className="relative w-full md:w-64 lg:w-80 aspect-video shrink-0 bg-neutral-800">
                {episode.still_path ? (
                  <Image
                    src={`${posterUrl}${episode.still_path}`}
                    alt={episode.name}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center text-neutral-600">
                    <FaPlay size={28} />
                  </div>
                )}
                <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                  <span className="w-11 h-11 rounded-full bg-red-600 text-white flex items-center justify-center">
                    <FaPlay size={14} className="ml-0.5" />
                  </span>
                </div>
                <span className="absolute top-2 left-2 bg-black/75 text-white text-[11px] font-bold px-2 py-0.5 rounded-md">
                  EP {episode.episode_number}
                </span>
              </div>

              <div className="p-4 md:p-5 flex-1 flex flex-col justify-center">
                <div className="flex justify-between items-start gap-3 mb-1">
                  <h3 className="text-lg md:text-xl font-semibold group-hover:text-red-500 transition-colors">
                    {episode.name}
                  </h3>
                  <div className="flex items-center gap-3 text-xs text-neutral-400 shrink-0">
                    {episode.runtime ? (
                      <span className="flex items-center gap-1">
                        <FaClock className="text-red-500/70" />
                        {episode.runtime} min
                      </span>
                    ) : null}
                    {episode.vote_average > 0 ? (
                      <span className="flex items-center gap-1 text-yellow-400">
                        <FaStar size={11} />
                        {episode.vote_average.toFixed(1)}
                      </span>
                    ) : null}
                  </div>
                </div>
                <p className="text-neutral-400 line-clamp-2 text-sm">
                  {episode.overview || "No overview available for this episode."}
                </p>
                {episode.air_date ? (
                  <p className="text-xs text-neutral-500 mt-2">
                    {formatDate(episode.air_date)}
                  </p>
                ) : null}
              </div>
            </Link>
          ))}
        </div>
      </section>

      {season.credits?.cast?.length ? (
        <DetailsSection title="Cast">
          <CastRow cast={season.credits.cast} navig="tv" />
        </DetailsSection>
      ) : null}
    </main>
  );
}
