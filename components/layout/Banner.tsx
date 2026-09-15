"use client";

import { useEffect, useState } from "react";
import BannerClientCard from "../cards/BannerClientCards";
import { fetchGenres, fetchMovies } from "@/lib/services/tmdb";
import { Movie, Genre } from "@/constant/types";

export default function Banner() {
  const [slides, setSlides] = useState<Movie[]>([]);
  const [genres, setGenres] = useState<Genre[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [data, genresData] = await Promise.all([
          fetchMovies("/trending/movie/week", 1),
          fetchGenres(),
        ]);
        const valid = (data.results || []).filter((item: Movie) => item.backdrop_path);
        setSlides(valid);
        setGenres(genresData || []);
      } catch (err) {
        console.error("Banner fetch error:", err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading || !slides.length) {
    return <div className="w-full h-96 min-h-[480px] bg-neutral-900/40 animate-pulse rounded-2xl" />;
  }

  return (
    <div className="w-full h-96 min-h-[480px] relative p-4">
      <BannerClientCard data={slides} genres={genres} />
    </div>
  );
}
