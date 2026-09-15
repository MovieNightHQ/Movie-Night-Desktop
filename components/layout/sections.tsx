"use client";

import { useEffect, useState } from "react";
import { SectionProps, Movie } from "../../constant/types";
import { fetchMovies } from "@/lib/services/tmdb";
import SectionRow from "./SectionRow";

function getSeeAllHref(endpoint: string, slug?: string) {
  if (!slug) return null;
  const isTv =
    endpoint.startsWith("/tv") ||
    endpoint.includes("/tv/") ||
    endpoint.includes("discover/tv") ||
    endpoint.includes("/trending/tv");
  return `/category?cat=${slug}${isTv ? "&type=tv" : ""}`;
}

export default function Section({ endpoint, title, slug }: SectionProps) {
  const [movies, setMovies] = useState<Movie[]>([]);

  useEffect(() => {
    async function load() {
      try {
        const data = await fetchMovies(endpoint, 1, "en-US");
        setMovies(data.results || []);
      } catch (err) {
        console.error(`Section fetch error [${title}]:`, err);
      }
    }
    load();
  }, [endpoint, title]);

  if (!movies.length) return null;

  return (
    <SectionRow
      title={title}
      movies={movies}
      seeAllHref={getSeeAllHref(endpoint, slug)}
    />
  );
}
