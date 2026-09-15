"use client";
import Image from "next/image";
import { useState } from "react";
import generateMovieAvatar from "../../lib/generateMovieAvatar";
import Link from "next/link";
import { encodeId } from "../../lib/hash";
import { posterUrl } from "@/constant/main";
import { TvSeasonCardProps } from "../../constant/types";

export default function TvSeasonCard({
  season,
  seriesId,
  seriesName,
}: TvSeasonCardProps) {
  const [imgError, setImgError] = useState(false);

  const title = season.name;
  const date = season.air_date;
  const episodes = season.episode_count;

  const fallbackAvatar = generateMovieAvatar(title || "Unknown");
  const imageSrc =
    !imgError && season.poster_path
      ? posterUrl + season.poster_path
      : fallbackAvatar;

  const encodedId =
    typeof seriesId === "number" ? encodeId(seriesId) : seriesId;

  return (
    <Link
      href={`/tv/season?id=${encodedId}&season=${season.season_number}`}
      className="group flex flex-col w-[168px] min-w-[168px] md:w-[196px] md:min-w-[196px]"
    >
      <div className="relative aspect-2/3 overflow-hidden rounded-xl shadow-lg mb-2.5 ring-1 ring-white/10 group-hover:ring-red-500/50 transition-all duration-300">
        <Image
          src={imageSrc}
          alt={title || "Poster"}
          fill
          className="object-cover brightness-90 group-hover:brightness-110 group-hover:scale-105 transition-all duration-300"
          onError={() => setImgError(true)}
        />
        <span className="absolute top-2 right-2 bg-black/75 text-white px-2 py-0.5 rounded-md text-[10px] font-bold">
          {episodes} {episodes === 1 ? "EP" : "EPS"}
        </span>
      </div>
      <div className="flex flex-col gap-1 px-0.5">
        <h3 className="text-white font-semibold text-sm md:text-base line-clamp-1 group-hover:text-red-500 transition-colors">
          {title}
        </h3>
        <div className="flex items-center gap-2 text-neutral-400 text-xs">
          <span>{date ? new Date(date).getFullYear() : "Upcoming"}</span>
          {season.vote_average > 0 ? (
            <span className="text-yellow-400">★ {season.vote_average.toFixed(1)}</span>
          ) : null}
        </div>
      </div>
    </Link>
  );
}
