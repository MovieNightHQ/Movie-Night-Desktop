"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import CastList from "@/components/cards/CastCard";
import Link from "next/link";
import { MovieDetail } from "@/constant/types";
import BackButton from "@/components/ui/BackButton";
import LoadingModel from "@/components/models/LoadingModel";
import { decodeId } from "@/lib/hash";
import { fetchMovieDetails } from "@/lib/services/tmdb";

export default function MovieCastPage() {
  const searchParams = useSearchParams();
  const encodedId = searchParams.get("id") || "";
  const id = decodeId(encodedId);

  const [data, setData] = useState<MovieDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) {
      setLoading(false);
      return;
    }

    async function load() {
      setLoading(true);
      try {
        const movie = await fetchMovieDetails(id!);
        setData(movie);
      } catch (err) {
        console.error("Failed to fetch movie cast:", err);
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [id]);

  if (loading) {
    return <LoadingModel message="Loading cast..." />;
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center">
        <p className="text-white text-xl">Movie not found.</p>
        <Link href="/home" className="text-red-500 hover:underline mt-4">
          Back to Home
        </Link>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-black text-white px-4 sm:px-6 lg:px-8 py-6">
      <div className="mt-5 mb-8">
        <p className="text-[11px] font-bold tracking-[0.22em] uppercase text-red-500 mb-2">
          Full cast
        </p>
        <h1 className="text-4xl md:text-5xl text-white mb-3">{data.title}</h1>
        <BackButton label="Back" />
      </div>
      <CastList cast={data.credits?.cast || []} navig="movie" />
    </main>
  );
}
