import TvSeasonCard from "@/components/cards/TvSeasonCard";
import type { Season } from "@/constant/types";

export default function SeasonRow({
  seasons,
  seriesId,
  seriesName,
}: {
  seasons: Season[];
  seriesId: string;
  seriesName: string;
}) {
  const ordered = [...seasons].sort((a, b) => {
    if (a.season_number === 0) return 1;
    if (b.season_number === 0) return -1;
    return a.season_number - b.season_number;
  });

  return (
    <div className="flex gap-3 md:gap-4 overflow-x-auto scrollbar-hide scroll-smooth py-1 px-2">
      {ordered.map((season) => (
        <TvSeasonCard
          key={season.id}
          season={season}
          seriesId={seriesId}
          seriesName={seriesName}
        />
      ))}
    </div>
  );
}
