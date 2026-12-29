import { useState } from "react";
import { FaStar } from "react-icons/fa";
import { FaPlay } from "react-icons/fa6";
import { Link, useParams } from "react-router-dom";
import CastRow from "@/components/layout/CastRow";
import SectionRow from "@/components/layout/SectionRow";
import TrailerRow from "@/components/layout/TrailerRow";
import BookMarkModel from "@/components/modals/BookMarkModel";
import PlaylistModel from "@/components/modals/PlayListModel";
import ReviewsModel from "@/components/modals/ReviewsModel";
import TrailerButtonModel from "@/components/modals/TrailerButtonModel";
import { MovieDetailPageSkeleton } from "@/components/Skeleton/MovieDetailPageSkeleton";
import AppImage from "@/components/ui/AppImage";
import BackButton from "@/components/ui/BackButton";
import ImagePreviewModal from "@/components/ui/ImagePreviewModal";
import NotFoundMessage from "@/components/ui/NotFoundMessage";
import ShareButton from "@/components/ui/ShareButton";
import { imageUrl } from "@movienighthq/tmdb";
import { useMovieDetails } from "@/hooks/useMovieDetails";
import formatDate from "@/lib/formatDate";
import generateMovieAvatar from "@/lib/generateMovieAvatar";
import { decodeId } from "@/lib/hash";
import { routes } from "@/lib/routes";
import { toShelfMovies } from "@/lib/toShelfMovies";
import { useAppConfigStore } from "@/store/useAppConfigStore";

export default function MoviePage() {
  const { id: encodedId = "" } = useParams<{ id: string }>();
  const id = decodeId(encodedId);

  const [previewOpen, setPreviewOpen] = useState(false);
  const features = useAppConfigStore((state) => state.config.features);
  const { movie: data, collection, loading } = useMovieDetails(id);

  if (loading) {
    return <MovieDetailPageSkeleton />;
  }

  if (!id || !data) {
    return <NotFoundMessage message="Movie not found." />;
  }

  const fallbackPoster = generateMovieAvatar(data.title || "Unknown");
  const imageSrc = data.poster_path
    ? imageUrl(data.poster_path, "w500")!
    : fallbackPoster;

  const isAvailable = Boolean(data.runtime && data.runtime > 0);
  const watchHref = routes.moviePlayer(encodedId);
  const trailerKey =
    data.videos?.results?.find(
      (v) => v.type === "Trailer" && v.site === "YouTube",
    )?.key || data.videos?.results?.[0]?.key;

  const runtime = data.runtime
    ? `${Math.floor(data.runtime / 60)}h ${data.runtime % 60}m`
    : null;

  return (
    <div className="min-h-screen bg-black text-white pb-10">
      <section className="relative min-h-[540px] lg:min-h-[580px] flex flex-col justify-between overflow-hidden">
        <div className="absolute inset-0">
          {data.backdrop_path ? (
            <AppImage
              src={imageUrl(data.backdrop_path, "w1280") || ""}
              alt={data.title || "Movie backdrop"}
              fill
              className="object-cover object-center"
              priority
            />
          ) : null}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/80 via-black/35 to-transparent" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-72 bg-gradient-to-t from-black via-black/75 to-transparent" />
        </div>

        <div className="relative z-10 flex flex-1 flex-col justify-between px-8 md:px-12 pt-6 pb-10">
          <div className="self-start">
            <BackButton label="Back" />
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
                alt={data.title || "Movie poster"}
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-300"
              />
            </button>

            <div className="flex-1 flex flex-col gap-5 text-center lg:text-left max-w-3xl">
              <p
                className="text-[11px] md:text-xs font-bold tracking-[0.22em] uppercase"
                style={{ color: "var(--accent-color)" }}
              >
                {data.tagline || "Movie"}
              </p>

              <h1 className="text-4xl sm:text-5xl md:text-6xl xl:text-7xl leading-[0.95] text-white drop-shadow-lg">
                {data.title || "Untitled"}
              </h1>

              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5 text-sm font-medium text-neutral-200">
                {data.vote_average > 0 && (
                  <span className="inline-flex items-center gap-1.5 font-semibold text-white">
                    <FaStar style={{ color: "var(--accent-color)" }} size={13} />
                    {data.vote_average.toFixed(1)}
                  </span>
                )}
                {data.vote_average > 0 && (data.release_date || runtime) && (
                  <span className="text-neutral-500">•</span>
                )}
                {data.release_date && <span>{formatDate(data.release_date)}</span>}
                {data.release_date && runtime && (
                  <span className="text-neutral-500">•</span>
                )}
                {runtime && <span>{runtime}</span>}
              </div>

              {data.genres?.length ? (
                <div className="flex flex-wrap gap-2 justify-center lg:justify-start">
                  {data.genres.map((item) => (
                    <Link
                      key={item.id}
                      to={routes.category(item.id)}
                      className="rounded-full border border-white/15 bg-white/8 px-3.5 py-1 text-xs font-medium text-neutral-200 backdrop-blur-md transition-colors hover:border-white/30 hover:bg-white/15 hover:text-white"
                    >
                      {item.name}
                    </Link>
                  ))}
                </div>
              ) : null}

              <p className="max-w-2xl text-neutral-300 leading-relaxed text-sm md:text-base line-clamp-4 mx-auto lg:mx-0">
                {data.overview || "No description available."}
              </p>

              <div className="flex flex-wrap gap-3 justify-center lg:justify-start items-center pt-1">
                {features.watchPlayer &&
                  (isAvailable ? (
                    <Link
                      to={watchHref}
                      className="inline-flex h-11 items-center gap-2 px-6 bg-white text-black text-sm font-bold rounded-xl hover:bg-neutral-200 transition-colors shadow-lg"
                    >
                      <FaPlay size={14} />
                      Watch now
                    </Link>
                  ) : (
                    <span className="inline-flex h-11 items-center gap-2 px-6 bg-white/10 text-neutral-300 text-sm font-semibold rounded-xl border border-white/15 backdrop-blur-md">
                      Coming soon
                    </span>
                  ))}

                <TrailerButtonModel trailerKey={trailerKey} />

                <div className="flex h-11 items-center gap-1 px-1.5 rounded-xl bg-white/8 border border-white/15 backdrop-blur-md">
                  <ReviewsModel id={id} type="movie" />
                  {features.bookmarks && (
                    <BookMarkModel
                      movieID={data.id}
                      title={data.title}
                      overview={data.overview}
                      backdrop={data.backdrop_path || ""}
                      poster={data.poster_path || ""}
                      type="movie"
                    />
                  )}
                  {features.playlists && (
                    <PlaylistModel
                      movieID={data.id}
                      title={data.title}
                      overview={data.overview}
                      backdrop={data.backdrop_path || ""}
                      poster={data.poster_path || ""}
                      type="movie"
                    />
                  )}
                  <ShareButton
                    type="movie"
                    id={data.id}
                    title={data.title || "Movie"}
                    image={imageSrc}
                    variant="icon"
                    className="!border-0 !bg-transparent hover:!bg-white/10"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {data.videos?.results?.length ? (
        <TrailerRow videos={data.videos.results} />
      ) : null}

      {data.credits?.cast?.length ? (
        <CastRow
          limit={16}
          cast={data.credits.cast}
          movieId={id}
          navig="movie"
        />
      ) : null}

      {collection?.parts?.length ? (
        <SectionRow
          title={collection.name}
          movies={toShelfMovies(
            [...collection.parts].sort(
              (a, b) =>
                new Date(a.release_date || 0).getTime() -
                new Date(b.release_date || 0).getTime(),
            ),
            "movie",
          )}
        />
      ) : null}

      {data.recommendations?.results?.length ? (
        <SectionRow
          title="Recommended"
          movies={toShelfMovies(data.recommendations.results, "movie")}
        />
      ) : null}

      {data.similar?.results?.length ? (
        <SectionRow
          title="More like this"
          movies={toShelfMovies(data.similar.results, "movie")}
        />
      ) : null}

      <ImagePreviewModal
        src={previewOpen ? imageSrc : null}
        alt={data.title || "Movie poster"}
        onClose={() => setPreviewOpen(false)}
      />
    </div>
  );
}
