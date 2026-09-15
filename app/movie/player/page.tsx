"use client";

import { useSearchParams } from "next/navigation";
import Image from "next/image";
import { useEffect, useState } from "react";
import { MovieDetail, StreamSource, TvDetail } from "@/constant/types";
import LoadingModel from "@/components/models/LoadingModel";
import Link from "next/link";
import { generateServerAvatar } from "@/lib/generateMovieAvatar";
import { StreamButtonSkeleton } from "@/components/ui/Skeleton";
import { decodeId } from "@/lib/hash";
import BackButton from "@/components/ui/BackButton";
import { fetchMovieDetails } from "@/lib/services/tmdb";
import { fetchWatchServer } from "@/lib/services/watchServer";

export default function MoviePlayerPage() {
  const searchParams = useSearchParams();
  const encodedId = searchParams.get("id") || "";
  const id = decodeId(encodedId);

  const [movie, setMovie] = useState<MovieDetail | TvDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [streamsLoading, setStreamsLoading] = useState(true);
  const [embedUrl, setEmbedUrl] = useState<string | null>(null);
  const [streamApi, setStreamApi] = useState<StreamSource[]>([]);

  useEffect(() => {
    async function fetchStreams() {
      if (!id) return;
      setStreamsLoading(true);
      try {
        const data = await fetchWatchServer("movie");

        if (Array.isArray(data) && data.length > 0) {
          setStreamApi(data as StreamSource[]);
          const firstUrl = (data[0] as any).full_url;
          if (firstUrl && id) {
            setEmbedUrl(firstUrl + id);
          }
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
        const data = await fetchMovieDetails(id);
        setMovie(data);
      } catch (err) {
        console.error("Failed to fetch content details:", err);
      } finally {
        setLoading(false);
      }
    }
    loadContent();
  }, [id]);

  if (loading) {
    return <LoadingModel message="Loading Player" />;
  }

  const title =
    (movie && ("title" in movie ? movie.title : (movie as TvDetail).name)) ||
    "Unknown Content";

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
    <div className="bg-black min-h-screen p-8">
      <div className=" space-y-4">
        <BackButton label="Back to details" />

        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold tracking-[0.22em] uppercase text-red-500 mb-1">
              Now playing
            </p>
            <h1 className="text-2xl md:text-4xl text-white leading-tight">
              {title}
            </h1>
          </div>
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
                  onClick={() => {
                    if (source.full_url && id) {
                      setEmbedUrl(source.full_url + id);
                    }
                  }}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg font-medium text-sm transition-colors cursor-pointer ${
                    id && embedUrl === source.full_url + id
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
      </div>
    </div>
  );
}
