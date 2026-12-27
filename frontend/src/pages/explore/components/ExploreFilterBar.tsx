import { useEffect, useRef, useState } from "react";
import { FaCheck, FaRotateLeft, FaStar } from "react-icons/fa6";
import { HiOutlineChevronDown } from "react-icons/hi2";
import { GENRE_MAP, LANGUAGES, REGIONS, SORT_OPTIONS } from "@/constant/main";

type OpenMenu = "genres" | "sort" | "year" | "rating" | "locale" | null;

interface ExploreFilterBarProps {
  activeFilterCount: number;
  sortBy: string;
  selectedGenres: number[];
  year: number;
  currentYear: number;
  minRating: number;
  region: string;
  contentLang: string;
  onSortChange: (value: string) => void;
  onToggleGenre: (id: number) => void;
  onClearGenres: () => void;
  onYearChange: (value: number) => void;
  onMinRatingChange: (value: number) => void;
  onRegionChange: (value: string) => void;
  onContentLangChange: (value: string) => void;
  onReset: () => void;
}

const GENRE_ENTRIES = Object.entries(GENRE_MAP).map(([name, id]) => ({
  id,
  label: name.replace(/_/g, " "),
}));

function FilterTrigger({
  label,
  active,
  open,
  onClick,
}: {
  label: string;
  active?: boolean;
  open?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all ${
        active || open
          ? "border-white/25 bg-white/12 text-white shadow-sm"
          : "border-white/10 bg-white/5 text-neutral-300 hover:border-white/20 hover:bg-white/10 hover:text-white"
      }`}
    >
      <span>{label}</span>
      <HiOutlineChevronDown
        size={13}
        className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`}
      />
    </button>
  );
}

export default function ExploreFilterBar({
  activeFilterCount,
  sortBy,
  selectedGenres,
  year,
  currentYear,
  minRating,
  region,
  contentLang,
  onSortChange,
  onToggleGenre,
  onClearGenres,
  onYearChange,
  onMinRatingChange,
  onRegionChange,
  onContentLangChange,
  onReset,
}: ExploreFilterBarProps) {
  const [openMenu, setOpenMenu] = useState<OpenMenu>(null);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!openMenu) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (barRef.current && !barRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenMenu(null);
    };
    window.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [openMenu]);

  const toggleMenu = (menu: Exclude<OpenMenu, null>) => {
    setOpenMenu((prev) => (prev === menu ? null : menu));
  };

  const sortLabel =
    SORT_OPTIONS.find((opt) => opt.value === sortBy)?.label ?? "Popularity";
  const genresLabel =
    selectedGenres.length > 0
      ? `Genres (${selectedGenres.length})`
      : "All Genres";
  const yearLabel = year < currentYear ? `Year: ${year}` : "All Years";
  const ratingLabel = minRating > 0 ? `Rating: ${minRating}+ ★` : "Rating ★";
  const localeActive = Boolean(region || contentLang);
  const localeLabel = localeActive ? "Region / Lang •" : "Region & Lang";

  const quickYears = [
    currentYear - 1,
    currentYear - 2,
    currentYear - 3,
    2020,
    2010,
    2000,
  ];

  return (
    <div
      ref={barRef}
      className="relative z-30 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-neutral-900/50 px-4 py-3 backdrop-blur-xl"
    >
      <div className="flex flex-wrap items-center gap-2.5">
        {/* Multi-Select All Genres Popover */}
        <div className="relative">
          <FilterTrigger
            label={genresLabel}
            active={selectedGenres.length > 0}
            open={openMenu === "genres"}
            onClick={() => toggleMenu("genres")}
          />
          {openMenu === "genres" && (
            <div className="absolute left-0 top-full mt-2 w-[340px] sm:w-[420px] rounded-2xl border border-white/15 bg-neutral-950/95 p-4 shadow-2xl backdrop-blur-2xl">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                  Select Multiple Genres
                </span>
                {selectedGenres.length > 0 && (
                  <button
                    type="button"
                    onClick={onClearGenres}
                    className="text-[11px] font-semibold text-red-400 hover:text-red-300"
                  >
                    Clear ({selectedGenres.length})
                  </button>
                )}
              </div>
              <div className="flex max-h-60 flex-wrap gap-2 overflow-y-auto pr-1 custom-scrollbar">
                {GENRE_ENTRIES.map(({ id, label }) => {
                  const selected = selectedGenres.includes(id);
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => onToggleGenre(id)}
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all ${
                        selected
                          ? "border-red-500 bg-red-600 text-white shadow-md shadow-red-950/50"
                          : "border-white/10 bg-white/5 text-neutral-300 hover:border-white/25 hover:bg-white/10 hover:text-white"
                      }`}
                    >
                      {selected && <FaCheck size={10} />}
                      <span>{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Sort Popover */}
        <div className="relative">
          <FilterTrigger
            label={`Sort: ${sortLabel}`}
            active={sortBy !== "popularity.desc"}
            open={openMenu === "sort"}
            onClick={() => toggleMenu("sort")}
          />
          {openMenu === "sort" && (
            <div className="absolute left-0 top-full mt-2 w-60 rounded-2xl border border-white/15 bg-neutral-950/95 p-2 shadow-2xl backdrop-blur-2xl">
              {SORT_OPTIONS.map((opt) => {
                const selected = opt.value === sortBy;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      onSortChange(opt.value);
                      setOpenMenu(null);
                    }}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-semibold transition-colors ${
                      selected
                        ? "bg-red-600/20 text-red-400"
                        : "text-neutral-300 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    <span>{opt.label}</span>
                    {selected && <FaCheck size={10} />}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Year Popover */}
        <div className="relative">
          <FilterTrigger
            label={yearLabel}
            active={year < currentYear}
            open={openMenu === "year"}
            onClick={() => toggleMenu("year")}
          />
          {openMenu === "year" && (
            <div className="absolute left-0 top-full mt-2 w-72 rounded-2xl border border-white/15 bg-neutral-950/95 p-4 shadow-2xl backdrop-blur-2xl space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                  Release Year
                </span>
                <span className="text-xs font-bold text-white">
                  {year < currentYear ? year : "All Years"}
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => onYearChange(currentYear)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                    year === currentYear
                      ? "bg-red-600 text-white"
                      : "bg-white/5 text-neutral-300 hover:bg-white/10"
                  }`}
                >
                  All
                </button>
                {quickYears.map((y) => (
                  <button
                    key={y}
                    type="button"
                    onClick={() => onYearChange(y)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                      year === y
                        ? "bg-red-600 text-white"
                        : "bg-white/5 text-neutral-300 hover:bg-white/10"
                    }`}
                  >
                    {y}
                  </button>
                ))}
              </div>
              <input
                type="range"
                min={1900}
                max={currentYear}
                value={year}
                onChange={(e) => onYearChange(Number(e.target.value))}
                className="w-full accent-red-600 cursor-pointer"
              />
            </div>
          )}
        </div>

        {/* Rating Popover */}
        <div className="relative">
          <FilterTrigger
            label={ratingLabel}
            active={minRating > 0}
            open={openMenu === "rating"}
            onClick={() => toggleMenu("rating")}
          />
          {openMenu === "rating" && (
            <div className="absolute left-0 top-full mt-2 w-72 rounded-2xl border border-white/15 bg-neutral-950/95 p-4 shadow-2xl backdrop-blur-2xl space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                  Minimum Rating
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-400">
                  <FaStar size={11} />
                  {minRating > 0 ? `${minRating.toFixed(1)}+` : "Any"}
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[0, 6, 7, 8, 9].map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => onMinRatingChange(r)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                      minRating === r
                        ? "bg-red-600 text-white"
                        : "bg-white/5 text-neutral-300 hover:bg-white/10"
                    }`}
                  >
                    {r === 0 ? "Any" : `${r}+`}
                  </button>
                ))}
              </div>
              <input
                type="range"
                min={0}
                max={9.5}
                step={0.5}
                value={minRating}
                onChange={(e) => onMinRatingChange(Number(e.target.value))}
                className="w-full accent-red-600 cursor-pointer"
              />
            </div>
          )}
        </div>

        {/* Region & Language Popover */}
        <div className="relative">
          <FilterTrigger
            label={localeLabel}
            active={localeActive}
            open={openMenu === "locale"}
            onClick={() => toggleMenu("locale")}
          />
          {openMenu === "locale" && (
            <div className="absolute left-0 top-full mt-2 w-72 rounded-2xl border border-white/15 bg-neutral-950/95 p-4 shadow-2xl backdrop-blur-2xl space-y-4">
              <div>
                <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                  Region
                </label>
                <select
                  value={region}
                  onChange={(e) => onRegionChange(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-neutral-900 px-3 py-2 text-xs font-semibold text-white outline-none focus:border-red-600"
                >
                  {REGIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                  Original Language
                </label>
                <select
                  value={contentLang}
                  onChange={(e) => onContentLangChange(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-neutral-900 px-3 py-2 text-xs font-semibold text-white outline-none focus:border-red-600"
                >
                  {LANGUAGES.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}
        </div>
      </div>

      {activeFilterCount > 0 && (
        <button
          type="button"
          onClick={() => {
            onReset();
            setOpenMenu(null);
          }}
          className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-neutral-300 transition-colors hover:border-red-500/40 hover:bg-red-600/15 hover:text-red-400"
        >
          <FaRotateLeft size={11} />
          <span>Reset ({activeFilterCount})</span>
        </button>
      )}
    </div>
  );
}
