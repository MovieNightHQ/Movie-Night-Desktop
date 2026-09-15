"use client";

import { useState } from "react";
import Image from "next/image";
import { FaCirclePlay } from "react-icons/fa6";
import { GrClose } from "react-icons/gr";
import { youtubeEmbedUrl } from "@/constant/main";

export type TrailerClip = {
  id?: string;
  key: string;
  name: string;
  type: string;
  site: string;
};

export default function TrailerRow({ videos }: { videos: TrailerClip[] }) {
  const clips = videos.filter(
    (v) =>
      v.site === "YouTube" &&
      v.key &&
      (v.type === "Trailer" || v.type === "Teaser"),
  );

  const [active, setActive] = useState<TrailerClip | null>(null);

  if (!clips.length) return null;

  return (
    <>
      <div className="flex gap-3 md:gap-4 overflow-x-auto scrollbar-hide scroll-smooth pb-2">
        {clips.map((video) => (
          <button
            key={video.id || video.key}
            type="button"
            onClick={() => setActive(video)}
            className="group min-w-[240px] md:min-w-[320px] text-left"
          >
            <div className="relative aspect-video rounded-xl overflow-hidden ring-1 ring-white/10 bg-zinc-900 group-hover:ring-red-500/50 transition-all">
              <Image
                src={`https://img.youtube.com/vi/${video.key}/hqdefault.jpg`}
                alt={video.name}
                fill
                className="object-cover brightness-90 group-hover:brightness-110"
                unoptimized
              />
              <div className="absolute inset-0 flex items-center justify-center bg-black/20 group-hover:bg-black/30 transition-colors">
                <span className="w-12 h-12 rounded-full bg-red-600 text-white flex items-center justify-center">
                  <FaCirclePlay size={22} />
                </span>
              </div>
            </div>
            <div className="px-0.5 mt-2">
              <h3 className="text-sm font-semibold text-white line-clamp-1 group-hover:text-red-500">
                {video.name}
              </h3>
              <span className="text-[10px] uppercase tracking-wider text-red-500 font-bold">
                {video.type}
              </span>
            </div>
          </button>
        ))}
      </div>

      {active ? (
        <div className="fixed inset-0 bg-black/80 flex justify-center items-center z-50 px-4">
          <div className="relative w-full max-w-4xl bg-black rounded-xl">
            <button
              type="button"
              onClick={() => setActive(null)}
              className="absolute -top-10 right-0 text-white text-2xl hover:text-red-500"
              aria-label="Close trailer"
            >
              <GrClose />
            </button>
            <div className="aspect-video w-full">
              <iframe
                src={`${youtubeEmbedUrl}${active.key}?autoplay=1`}
                title={active.name}
                allowFullScreen
                className="w-full h-full rounded-xl"
              />
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
