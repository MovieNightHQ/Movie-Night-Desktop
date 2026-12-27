import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTMDB } from "@movienighthq/tmdb/react";
import ChatMovieCard from "@/components/chat/ChatMovieCard";
import type { Movie } from "@/constant/types";

interface MessageParserProps {
  content: string;
  customCss?: string;
}

interface SearchResponse {
  results?: Movie[];
}

export function MessageParser({ content, customCss = "" }: MessageParserProps) {
  const tmdb = useTMDB();

  const matches = useMemo(() => {
    const regex = /(🎬|📺)\s*\*\*(.*?)\*\*\s*\((\d{4})\)/g;
    return [...content.matchAll(regex)].map((m) => ({
      isTv: m[1] === "📺",
      title: m[2].trim(),
      year: m[3],
    }));
  }, [content]);

  const { data: moviesData = [] } = useQuery({
    queryKey: ["nightguide-cards", matches],
    queryFn: async () => {
      const results = await Promise.all(
        matches.map(async ({ isTv, title, year }) => {
          try {
            const mediaType = isTv ? "tv" : "movie";
            const data = await tmdb.request<SearchResponse>({
              method: "GET",
              path: `/search/${mediaType}`,
              access: "public",
              query: { query: title, page: 1 },
              supportsLanguage: true,
            });
            const items = data.results ?? [];
            const found =
              items.find((m) => {
                const date = isTv ? m.first_air_date : m.release_date;
                return date?.startsWith(year);
              }) ?? items[0];

            return found ? { ...found, media_type: mediaType } : null;
          } catch {
            return null;
          }
        }),
      );

      const seen = new Set<number>();
      return results.filter((item): item is Movie => {
        if (!item || seen.has(item.id)) return false;
        seen.add(item.id);
        return true;
      });
    },
    enabled: matches.length > 0,
    staleTime: 1000 * 60 * 30,
  });

  const cleanContent = content.replace(/\[(?:movie|tv):\s*\d+\]/g, "");
  const boldParts = cleanContent.split(/\*\*(.*?)\*\*/g);

  return (
    <div className={`flex flex-col gap-4 w-full ${customCss}`.trim()}>
      <div
        className="whitespace-pre-wrap leading-7 text-sm md:text-[15px] text-neutral-200"
        style={{ fontFamily: "var(--font-roboto), sans-serif" }}
      >
        {boldParts.map((part, index) =>
          index % 2 === 1 ? (
            <strong key={index} className="font-semibold text-white">
              {part}
            </strong>
          ) : (
            <span key={index}>{part}</span>
          ),
        )}
      </div>

      {moviesData.length > 0 && (
        <div className="flex gap-3 overflow-x-auto pb-2 custom-scrollbar">
          {moviesData.map((movie) => (
            <ChatMovieCard key={`${movie.media_type}-${movie.id}`} movie={movie} />
          ))}
        </div>
      )}
    </div>
  );
}
