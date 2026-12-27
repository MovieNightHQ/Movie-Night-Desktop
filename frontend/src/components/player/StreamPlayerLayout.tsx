import type { ReactNode } from "react";
import AppImage from "@/components/ui/AppImage";
import BackButton from "@/components/ui/BackButton";
import { StreamButtonSkeleton } from "@/components/Skeleton/Skeleton";
import type { StreamSource } from "@/constant/types";
import { generateServerAvatar } from "@/lib/generateMovieAvatar";

interface StreamPlayerLayoutProps {
  title: string;
  subtitle?: string;
  backLabel: string;
  embedUrl: string | null;
  sources: StreamSource[];
  streamsLoading: boolean;
  isSourceActive: (source: StreamSource) => boolean;
  onSelectSource: (source: StreamSource) => void;
  children?: ReactNode;
}

export default function StreamPlayerLayout({
  title,
  subtitle,
  backLabel,
  embedUrl,
  sources,
  streamsLoading,
  isSourceActive,
  onSelectSource,
  children,
}: StreamPlayerLayoutProps) {
  return (
    <div className="bg-black min-h-screen px-4 sm:px-6 lg:px-8 py-5 pb-12">
      <div className="w-full max-w-6xl mx-auto space-y-4">
        <BackButton label={backLabel} />

        <div>
          <p className="text-[11px] font-bold tracking-[0.22em] uppercase text-red-500 mb-1">
            Now playing
          </p>
          <h1 className="text-2xl md:text-4xl text-white leading-tight">
            {title}
            {subtitle ? (
              <span className="text-neutral-400"> {subtitle}</span>
            ) : null}
          </h1>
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
              <p>
                {streamsLoading ? "Loading sources..." : "No stream available."}
              </p>
            </div>
          )}
        </div>

        <div>
          <p className="text-neutral-400 text-sm mb-3">
            Switch sources if playback fails.
          </p>
          <div className="flex flex-wrap gap-2">
            {streamsLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <StreamButtonSkeleton key={i} />
              ))
            ) : sources.length > 0 ? (
              sources.map((source, index) => {
                const name = source.name || `Stream ${index + 1}`;
                const active = isSourceActive(source);
                return (
                  <button
                    type="button"
                    key={source.id || `${name}-${index}`}
                    onClick={() => onSelectSource(source)}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg font-medium text-sm transition-colors cursor-pointer ${
                      active
                        ? "bg-red-600 text-white"
                        : "bg-neutral-800 text-neutral-300 hover:bg-neutral-700"
                    }`}
                  >
                    <AppImage
                      src={generateServerAvatar(name)}
                      alt=""
                      width={22}
                      height={22}
                      className="rounded-full"
                    />
                    {name}
                  </button>
                );
              })
            ) : (
              <p className="text-neutral-500 text-sm">No sources found.</p>
            )}
          </div>
        </div>

        {children}
      </div>
    </div>
  );
}
