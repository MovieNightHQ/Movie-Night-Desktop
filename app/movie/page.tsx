"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { FaPlay } from "react-icons/fa6";
import CastRow from "@/components/layout/CastRow";
import DetailsSection from "@/components/layout/DetailsSection";
import TrailerRow from "@/components/layout/TrailerRow";
import SectionRow from "@/components/layout/SectionRow";
import generateMovieAvatar from "@/lib/generateMovieAvatar";
import { posterUrl, backdropUrl } from "@/constant/main";
import { Collection, MovieDetail } from "@/constant/types";
import BookMarkModel from "@/components/models/BookMarkModel";
import TrailerButtonModel from "@/components/models/TrailerButtonModel";
import formatDate from "@/lib/formatDate";
import { GenresShips, RatingStars, Ships } from "@/components/ships";
import ReviewsModel from "@/components/models/ReviewsModel";
import PlaylistModel from "@/components/models/PlayListModel";
import BackButton from "@/components/ui/BackButton";
import { toShelfMovies } from "@/lib/toShelfMovies";
import { MovieDetailPageSkeleton } from "@/components/ui/Skeleton";
import { decodeId } from "@/lib/hash";
import { fetchMovieDetails, getCollectionDetails } from "@/lib/services/tmdb";

export default function MoviePage() {
  const searchParams = useSearchParams();
  const encodedId = searchParams.get("id") || "";
  const id = decodeId(encodedId);

  const [data, setData] = useState<MovieDetail | null>(null);
  const [collection, setCollection] = useState<Collection | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!id) {
      setNotFound(true);
      setLoading(false);
      return;
    }

    async function load() {
      setLoading(true);
      setNotFound(false);
      try {
        const movie = await fetchMovieDetails(id!);
        if (!movie) {
          setNotFound(true);
          return;
        }
        setData(movie);

        if (movie.belongs_to_collection) {
          const col = await getCollectionDetails(
            movie.belongs_to_collection.id.toString(),
          );
          setCollection(col);
        }
      } catch (err) {
        console.error("Failed to load movie:", err);
        setNotFound(true);
      } finally {
        setLoading(false);
      }
    }

    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [encodedId]);

  if (loading) {
    return <MovieDetailPageSkeleton />;
  }

  if (notFound || !data) {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center">
        <p className="text-white text-xl">Movie not found.</p>
        <Link href="/home" className="text-red-500 hover:underline mt-4">
          Back to Home
        </Link>
      </div>
    );
  }

  const imageSrc = data?.poster_path
    ? posterUrl + data.poster_path
    : generateMovieAvatar(data.title || "Unknown");

  const isAvailable = Boolean(data?.runtime && data.runtime > 0);
  const year = data?.release_date ? data.release_date.split("-")[0] : "";
  const watchHref = `/movie/player?id=${encodedId}`;

  const trailerKey =
    data?.videos?.results?.find(
      (v) => v.type === "Trailer" && v.site === "YouTube",
    )?.key || data?.videos?.results?.[0]?.key;

  const runtime = data.runtime
    ? `${Math.floor(data.runtime / 60)}h ${data.runtime % 60}m`
    : null;

  return (
    <main className="min-h-screen bg-black text-white pb-10">
      <section className="relative min-h-[min(72vh,780px)]">
        <div className="absolute inset-0">
          {data.backdrop_path ? (
            <Image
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
              <Image
                src={imageSrc}
                alt={data.title || "Movie poster"}
                width={500}
                height={750}
                className="rounded-2xl shadow-2xl ring-1 ring-white/10 w-full h-auto"
              />
            </div>

            <div className="flex-1 flex flex-col gap-5 text-center lg:text-left max-w-3xl">
              {data.tagline ? (
                <p className="text-[11px] md:text-xs font-bold tracking-[0.22em] uppercase text-red-500">
                  {data.tagline}
                </p>
              ) : (
                <p className="text-[11px] md:text-xs font-bold tracking-[0.22em] uppercase text-red-500">
                  Movie
                </p>
              )}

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
                    <Link key={item.id} href={`/category?cat=${item.id}`}>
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
                    href={watchHref}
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
                  <ReviewsModel id={id!} type="movie" />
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
            movieId={id!}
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
    </main>
  );
}
