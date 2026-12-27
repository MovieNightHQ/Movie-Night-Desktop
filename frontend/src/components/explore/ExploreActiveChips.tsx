import { FaFilter, FaRotateLeft, FaXmark } from "react-icons/fa6";
import { GENRE_MAP, LANGUAGES, REGIONS, SORT_OPTIONS } from "@/constant/main";

interface ExploreActiveChipsProps {
  selectedGenres: number[];
  minRating: number;
  year: number;
  currentYear: number;
  region: string;
  contentLang: string;
  sortBy: string;
  onToggleGenre: (id: number) => void;
  onClearMinRating: () => void;
  onClearYear: () => void;
  onClearRegion: () => void;
  onClearLang: () => void;
  onClearSort: () => void;
  onResetAll: () => void;
}

const GENRE_NAME_BY_ID = Object.entries(GENRE_MAP).reduce<
  Record<number, string>
>((acc, [name, id]) => {
  acc[id] = name.replace(/_/g, " ");
  return acc;
}, {});

function FilterChip({
  label,
  onRemove,
}: {
  label: string;
  onRemove: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onRemove}
      className="group flex items-center gap-1.5 bg-neutral-800/80 hover:bg-red-600/20 text-neutral-200 hover:text-red-400 border border-neutral-700/50 hover:border-red-600/40 px-3 py-1 rounded-xl text-xs font-medium transition-all"
    >
      <span>{label}</span>
      <FaXmark
        size={10}
        className="text-neutral-400 group-hover:text-red-400"
      />
    </button>
  );
}

export default function ExploreActiveChips({
  selectedGenres,
  minRating,
  year,
  currentYear,
  region,
  contentLang,
  sortBy,
  onToggleGenre,
  onClearMinRating,
  onClearYear,
  onClearRegion,
  onClearLang,
  onClearSort,
  onResetAll,
}: ExploreActiveChipsProps) {
  const sortLabel = SORT_OPTIONS.find((opt) => opt.value === sortBy)?.label;
  const regionLabel = REGIONS.find((opt) => opt.value === region)?.label;
  const langLabel = LANGUAGES.find((opt) => opt.value === contentLang)?.label;

  return (
    <div className="mt-4 pt-4 border-t border-white/5 flex flex-wrap items-center gap-2">
      <span className="text-[11px] font-bold text-neutral-500 uppercase tracking-wider mr-1 flex items-center gap-1.5">
        <FaFilter className="text-red-500 text-[10px]" />
        Active Filters:
      </span>

      {selectedGenres.map((id) => (
        <FilterChip
          key={id}
          label={GENRE_NAME_BY_ID[id] ?? String(id)}
          onRemove={() => onToggleGenre(id)}
        />
      ))}

      {minRating > 0 && (
        <FilterChip label={`≥ ${minRating} ★`} onRemove={onClearMinRating} />
      )}

      {year < currentYear && (
        <FilterChip label={`Released: ${year}`} onRemove={onClearYear} />
      )}

      {region && (
        <FilterChip
          label={`Region: ${regionLabel ?? region}`}
          onRemove={onClearRegion}
        />
      )}

      {contentLang && (
        <FilterChip
          label={`Language: ${langLabel ?? contentLang}`}
          onRemove={onClearLang}
        />
      )}

      {sortBy !== "popularity.desc" && (
        <FilterChip
          label={`Sort: ${sortLabel ?? sortBy}`}
          onRemove={onClearSort}
        />
      )}

      <button
        type="button"
        onClick={onResetAll}
        className="flex items-center gap-1 text-[11px] font-bold text-red-500 hover:text-red-400 underline underline-offset-4 ml-2 transition-colors"
      >
        <FaRotateLeft size={10} />
        <span>Clear All</span>
      </button>
    </div>
  );
}
