import { Link, useParams } from "react-router-dom";
import { FaPlay } from "react-icons/fa6";
import CastRow from "@/components/layout/CastRow";
import DetailsSection from "@/components/layout/DetailsSection";
import SectionRow from "@/components/layout/SectionRow";
import TrailerRow from "@/components/layout/TrailerRow";
import BookMarkModel from "@/components/modals/BookMarkModel";
import PlaylistModel from "@/components/modals/PlayListModel";
import ReviewsModel from "@/components/modals/ReviewsModel";
import TrailerButtonModel from "@/components/modals/TrailerButtonModel";
import { GenresShips, RatingStars, Ships } from "@/components/ships";
import AppImage from "@/components/ui/AppImage";
import BackButton from "@/components/ui/BackButton";
import NotFoundMessage from "@/components/ui/NotFoundMessage";
import { MovieDetailPageSkeleton } from "@/components/Skeleton/Skeleton";
import { backdropUrl, posterUrl } from "@/constant/main";
import { useMovieDetails } from "@/hooks/useMovieDetails";
import formatDate from "@/lib/formatDate";
import generateMovieAvatar from "@/lib/generateMovieAvatar";
import { decodeId } from "@/lib/hash";
import { routes } from "@/lib/routes";
import { toShelfMovies } from "@/lib/toShelfMovies";

export default function MoviePage() {
  const { id: encodedId = "" } = useParams<{ id: string }>();
  const id = decodeId(encodedId);

  const { movie: data, collection, loading } = useMovieDetails(id);

  if (loading) {
    return <MovieDetailPageSkeleton />;
  }

  if (!id || !data) {
    return <NotFoundMessage message="Movie not found." />;
  }

  const fallbackPoster = generateMovieAvatar(data.title || "Unknown");
  const imageSrc = data.poster_path
    ? posterUrl + data.poster_path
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
      <section className="relative min-h-[min(72vh,780px)]">
        <div className="absolute inset-0">
          {data.backdrop_path ? (
            <AppImage
              src={backdropUrl + data.backdrop_path}
              alt={data.title || "Movie backdrop"}
              fill
              className="object-cover object-center"
              priority
            />
          ) : null}
          <div className="absolute inset-0 bg-linear-to-t from-black via-transparent to-black/30" />
        </div>

        <div className="relative z-10 px-4 sm:px-6 lg:px-8 pt-5 pb-10">
          <BackButton label="Back" />

          <div className="flex flex-col lg:flex-row gap-6 lg:gap-10 items-center lg:items-end mt-6 lg:mt-10">
            <div className="w-[180px] sm:w-[220px] lg:w-[240px] shrink-0">
              <AppImage
                src={imageSrc}
                fallbackSrc={fallbackPoster}
                alt={data.title || "Movie poster"}
                width={500}
                height={750}
                className="rounded-2xl shadow-2xl ring-1 ring-white/10 w-full h-auto"
              />
            </div>

            <div className="flex-1 flex flex-col gap-5 text-center lg:text-left max-w-3xl">
              <p className="text-[11px] md:text-xs font-bold tracking-[0.22em] uppercase text-red-500">
                {data.tagline || "Movie"}
              </p>

              <h1 className="text-4xl sm:text-5xl md:text-6xl xl:text-7xl leading-[0.95] text-white">
                {data.title || "Untitled"}
              </h1>

              <div className="flex flex-wrap gap-2 justify-center lg:justify-start">
                <Ships ship={formatDate(data.release_date)} />
                {runtime ? <Ships ship={runtime} /> : null}
                <Ships
                  ship={
                    <span className="flex items-center gap-2">
                      <span>{data.vote_average.toFixed(1)}/10</span>
                      <RatingStars rating={data.vote_average} />
                    </span>
                  }
                />
              </div>

              {data.genres?.length ? (
                <div className="flex flex-wrap gap-2 justify-center lg:justify-start">
                  {data.genres.map((item) => (
                    <Link key={item.id} to={routes.category(item.id)}>
                      <GenresShips ship={item.name} />
                    </Link>
                  ))}
                </div>
              ) : null}

              <p className="max-w-2xl text-neutral-300 leading-relaxed text-sm md:text-base line-clamp-5 mx-auto lg:mx-0">
                {data.overview || "No description available."}
              </p>

              <div className="flex flex-wrap gap-3 justify-center lg:justify-start items-center">
                {isAvailable ? (
                  <Link
                    to={watchHref}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-white text-black text-sm md:text-base font-bold rounded-lg hover:bg-neutral-200 transition-colors"
                  >
                    <FaPlay size={16} />
                    Watch now
                  </Link>
                ) : (
                  <span className="inline-flex items-center gap-2 px-6 py-3 bg-white/10 text-white text-sm font-bold rounded-lg ring-1 ring-white/15">
                    Coming soon
                  </span>
                )}
                <TrailerButtonModel trailerKey={trailerKey} />
                <div className="flex items-center gap-3 px-3 py-2 rounded-lg bg-white/5 ring-1 ring-white/10">
                  <ReviewsModel id={id} type="movie" />
                  <BookMarkModel
                    movieID={data.id}
                    title={data.title}
                    overview={data.overview}
                    backdrop={data.backdrop_path || ""}
                    poster={data.poster_path || ""}
                    type="movie"
                  />
                  <PlaylistModel
                    movieID={data.id}
                    title={data.title}
                    overview={data.overview}
                    backdrop={data.backdrop_path || ""}
                    poster={data.poster_path || ""}
                    type="movie"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {data.videos?.results?.length ? (
        <DetailsSection title="Trailers & clips">
          <TrailerRow videos={data.videos.results} />
        </DetailsSection>
      ) : null}

      {data.credits?.cast?.length ? (
        <DetailsSection title="Cast">
          <CastRow
            limit={12}
            cast={data.credits.cast}
            movieId={id}
            navig="movie"
          />
        </DetailsSection>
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
    </div>
  );
}
