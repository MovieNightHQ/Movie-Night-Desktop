import { useState } from "react";
import { FaClock, FaPlay, FaStar } from "react-icons/fa6";
import { Link, useParams } from "react-router-dom";
import CastRow from "@/components/layout/CastRow";
import TrailerButtonModel from "@/components/modals/TrailerButtonModel";
import AppImage from "@/components/ui/AppImage";
import BackButton from "@/components/ui/BackButton";
import ImagePreviewModal from "@/components/ui/ImagePreviewModal";
import NotFoundMessage from "@/components/ui/NotFoundMessage";
import { imageUrl } from "@movienighthq/tmdb";
import type { Episode } from "@/types";
import { useTvSeasonDetails } from "@/hooks/useTvSeasonDetails";
import formatDate from "@/lib/formatDate";
import generateMovieAvatar from "@/lib/generateMovieAvatar";
import { decodeId } from "@/lib/hash";
import { routes } from "@/lib/routes";
import { useAppConfigStore } from "@/store/useAppConfigStore";
import { SeasonDetailPageSkeleton } from "./components/skeleton/SeasonDetailPageSkeleton";

export default function SeasonPage() {
  const { id: encodedId = "", season: seasonNum = "" } = useParams<{
    id: string;
    season: string;
  }>();
  const id = decodeId(encodedId);

  const [previewOpen, setPreviewOpen] = useState(false);
  const watchEnabled = useAppConfigStore(
    (state) => state.config.features.watchPlayer,
  );
  const { series, season, loading } = useTvSeasonDetails(id, seasonNum);

  if (loading) {
    return <SeasonDetailPageSkeleton />;
  }

  if (!id || !seasonNum || !series || !season) {
    return <NotFoundMessage message="Season not found." />;
  }

  const fallbackPoster = generateMovieAvatar(season.name || "Unknown");
  const imageSrc = season.poster_path
    ? imageUrl(season.poster_path, "w500")!
    : fallbackPoster;

  const trailerKey =
    season.videos?.results?.find(
      (v) => v.type === "Trailer" && v.site === "YouTube",
    )?.key || season.videos?.results?.[0]?.key;

  const firstEpisode = season.episodes?.[0];
  const watchHref = firstEpisode
    ? routes.tvPlayer(encodedId, season.season_number, firstEpisode.episode_number)
    : null;

  const seriesHref = routes.tv(encodedId);

  return (
    <div className="min-h-screen bg-black text-white pb-10">
      <section className="relative min-h-[500px] lg:min-h-[540px] flex flex-col justify-between overflow-hidden">
        <div className="absolute inset-0">
          {series.backdrop_path ? (
            <AppImage
              src={imageUrl(series.backdrop_path, "w1280") || ""}
              alt={series.name}
              fill
              className="object-cover object-center"
              priority
            />
          ) : null}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/85 via-black/45 to-transparent" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-72 bg-gradient-to-t from-black via-black/75 to-transparent" />
        </div>

        <div className="relative z-10 flex flex-1 flex-col justify-between px-8 md:px-12 pt-6 pb-10">
          <div className="flex flex-wrap items-center gap-2 self-start">
            <BackButton label="Back" />
            <Link
              to={seriesHref}
              className="inline-flex items-center px-4 py-2 rounded-xl bg-white/8 hover:bg-white/15 text-neutral-200 hover:text-white border border-white/15 backdrop-blur-md text-xs font-bold uppercase tracking-wider transition-colors"
            >
              {series.name}
            </Link>
          </div>

          <div className="flex flex-col lg:flex-row gap-6 lg:gap-10 items-center lg:items-end mt-8">
            <button
              type="button"
              onClick={() => setPreviewOpen(true)}
              className="group relative aspect-2/3 w-[180px] sm:w-[220px] lg:w-[240px] shrink-0 overflow-hidden rounded-2xl shadow-2xl ring-1 ring-white/15 hover:ring-white/35 transition-all cursor-zoom-in"
            >
              <AppImage
                src={imageSrc}
                fallbackSrc={fallbackPoster}
                alt={season.name}
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-300"
              />
            </button>

            <div className="flex-1 flex flex-col gap-4 text-center lg:text-left max-w-3xl">
              <p
                className="text-[11px] md:text-xs font-bold tracking-[0.22em] uppercase"
                style={{ color: "var(--accent-color)" }}
              >
                {series.name}
              </p>

              <h1 className="text-4xl sm:text-5xl md:text-6xl leading-[0.95] text-white drop-shadow-lg">
                {season.name}
              </h1>

              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5 text-sm font-medium text-neutral-200">
                {season.vote_average > 0 && (
                  <span className="inline-flex items-center gap-1.5 font-semibold text-white">
                    <FaStar style={{ color: "var(--accent-color)" }} size={13} />
                    {season.vote_average.toFixed(1)}
                  </span>
                )}
                {season.vote_average > 0 && season.air_date && (
                  <span className="text-neutral-500">•</span>
                )}
                {season.air_date && <span>{formatDate(season.air_date)}</span>}
                <span className="text-neutral-500">•</span>
                <span>{season.episodes.length} Episodes</span>
              </div>

              <p className="text-neutral-300 leading-relaxed text-sm md:text-base line-clamp-4 max-w-2xl mx-auto lg:mx-0">
                {season.overview ||
                  `${season.name} of ${series.name} includes ${season.episodes.length} episodes.`}
              </p>

              <div className="flex flex-wrap gap-3 justify-center lg:justify-start items-center pt-1">
                {watchEnabled && watchHref ? (
                  <Link
                    to={watchHref}
                    className="inline-flex h-11 items-center gap-2 px-6 bg-white text-black text-sm font-bold rounded-xl hover:bg-neutral-200 transition-colors shadow-lg"
                  >
                    <FaPlay size={14} />
                    Watch season
                  </Link>
                ) : null}
                <TrailerButtonModel trailerKey={trailerKey} title={season.name} />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="px-8 md:px-12 py-6">
        <div className="flex items-center gap-3 mb-5">
          <span
            className="w-1 h-7 md:h-8 rounded-full shadow-[0_0_12px_var(--accent-glow)] shrink-0"
            style={{ backgroundColor: "var(--accent-color)" }}
          />
          <h2 className="text-2xl md:text-3xl lg:text-[2.1rem] text-white tracking-wide">
            Episodes ({season.episodes.length})
          </h2>
        </div>

        <div className="flex flex-col gap-3">
          {season.episodes.map((episode: Episode) => (
            <Link
              to={routes.tvPlayer(
                encodedId,
                season.season_number,
                episode.episode_number,
              )}
              key={episode.id}
              className="group rounded-2xl border border-white/10 bg-white/[0.03] hover:border-white/20 hover:bg-white/[0.06] overflow-hidden transition-all flex flex-col md:flex-row"
            >
              <div className="relative w-full md:w-64 lg:w-76 aspect-video shrink-0 bg-neutral-900 overflow-hidden">
                {episode.still_path ? (
                  <AppImage
                    src={imageUrl(episode.still_path, "w500") || ""}
                    alt={episode.name}
                    fill
                    className="object-cover brightness-[0.85] group-hover:brightness-105 group-hover:scale-105 transition-all duration-300"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center text-neutral-600">
                    <FaPlay size={24} />
                  </div>
                )}
                <div className="absolute inset-0 bg-black/25 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                  <span
                    className="w-11 h-11 rounded-full text-white flex items-center justify-center shadow-lg transition-transform duration-300 group-hover:scale-105"
                    style={{
                      backgroundColor: "var(--accent-color)",
                      boxShadow: "0 4px 16px var(--accent-glow)",
                    }}
                  >
                    <FaPlay size={14} className="ml-0.5" />
                  </span>
                </div>
                <span className="absolute top-2.5 left-2.5 bg-black/70 backdrop-blur-md border border-white/10 text-white text-[11px] font-semibold px-2 py-0.5 rounded-md">
                  EP {episode.episode_number}
                </span>
              </div>

              <div className="p-4 md:p-5 flex-1 flex flex-col justify-center min-w-0">
                <div className="flex justify-between items-start gap-3 mb-1.5">
                  <p
                    className="text-base md:text-lg font-semibold text-white truncate group-hover:text-neutral-200 transition-colors"
                    style={{ fontFamily: "var(--font-roboto), sans-serif" }}
                  >
                    {episode.name}
                  </p>
                  <div className="flex items-center gap-3 text-xs text-neutral-400 shrink-0">
                    {episode.runtime ? (
                      <span className="inline-flex items-center gap-1">
                        <FaClock
                          size={11}
                          style={{ color: "var(--accent-color)" }}
                        />
                        {episode.runtime} min
                      </span>
                    ) : null}
                    {episode.vote_average > 0 ? (
                      <span className="inline-flex items-center gap-1 font-semibold text-white">
                        <FaStar
                          size={11}
                          style={{ color: "var(--accent-color)" }}
                        />
                        {episode.vote_average.toFixed(1)}
                      </span>
                    ) : null}
                  </div>
                </div>
                <p className="text-neutral-400 line-clamp-2 text-sm leading-relaxed">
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
        <CastRow cast={season.credits.cast} navig="tv" />
      ) : null}

      <ImagePreviewModal
        src={previewOpen ? imageSrc : null}
        alt={season.name}
        onClose={() => setPreviewOpen(false)}
      />
    </div>
  );
}
