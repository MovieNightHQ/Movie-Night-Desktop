import { FaRotateLeft, FaSliders, FaStar } from "react-icons/fa6";
import { HiOutlineChevronDown } from "react-icons/hi2";
import { GENRE_MAP, LANGUAGES, REGIONS, SORT_OPTIONS } from "@/constant/main";

interface ExploreFilterPanelProps {
  visible: boolean;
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
  onYearChange: (value: number) => void;
  onMinRatingChange: (value: number) => void;
  onRegionChange: (value: string) => void;
  onContentLangChange: (value: string) => void;
  onReset: () => void;
}

function SelectField({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: readonly { value: string; label: string }[];
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <label className="block text-[11px] font-bold uppercase tracking-wider text-neutral-400 mb-2">
        {label}
      </label>
      <div className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full bg-neutral-900 border border-neutral-800 text-white text-xs font-semibold rounded-xl py-3 px-4 appearance-none outline-none focus:border-red-600 transition-all cursor-pointer hover:bg-neutral-800/80"
        >
          {options.map((opt) => (
            <option
              key={opt.value}
              value={opt.value}
              className="bg-neutral-900 text-white"
            >
              {opt.label}
            </option>
          ))}
        </select>
        <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-neutral-500">
          <HiOutlineChevronDown size={14} />
        </div>
      </div>
    </div>
  );
}

export default function ExploreFilterPanel({
  visible,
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
  onYearChange,
  onMinRatingChange,
  onRegionChange,
  onContentLangChange,
  onReset,
}: ExploreFilterPanelProps) {
  const yearPercent = ((year - 1900) / (currentYear - 1900)) * 100;
  const ratingPercent = (minRating / 10) * 100;

  return (
    <aside
      className={`w-full lg:w-72 xl:w-80 shrink-0 ${
        visible ? "block" : "hidden lg:block"
      }`}
    >
      <div className="bg-neutral-900/40 backdrop-blur-xl border border-neutral-800 rounded-3xl p-6 shadow-2xl space-y-6 lg:sticky lg:top-4">
        <div className="flex items-center justify-between pb-4 border-b border-neutral-800/80">
          <div className="flex items-center gap-2">
            <FaSliders className="text-red-500" />
            <h2 className="text-xs font-bold uppercase tracking-wider text-neutral-300">
              Refine Catalog
            </h2>
          </div>

          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={onReset}
              className="text-[11px] font-bold text-neutral-400 hover:text-red-500 flex items-center gap-1 transition-colors"
            >
              <FaRotateLeft size={10} />
              <span>Reset</span>
            </button>
          )}
        </div>

        <SelectField
          label="Sort Criteria"
          value={sortBy}
          options={SORT_OPTIONS}
          onChange={onSortChange}
        />

        <div>
          <div className="flex items-center justify-between mb-3">
            <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
              Genres
            </label>
            {selectedGenres.length > 0 && (
              <span className="text-[10px] font-bold text-red-500">
                {selectedGenres.length} selected
              </span>
            )}
          </div>
          <div className="flex flex-wrap gap-2 max-h-[220px] overflow-y-auto pr-1 custom-scrollbar">
            {Object.entries(GENRE_MAP).map(([name, id]) => {
              const isSelected = selectedGenres.includes(id);
              const cleanName = name.replace(/_/g, " ");
              return (
                <button
                  type="button"
                  key={`${name}-${id}`}
                  onClick={() => onToggleGenre(id)}
                  className={`text-xs px-3 py-1.5 rounded-xl font-semibold transition-all duration-200 ${
                    isSelected
                      ? "bg-red-600 text-white shadow-md shadow-red-950/40 border border-red-500 scale-[1.02]"
                      : "bg-neutral-800/40 border border-neutral-700/40 text-neutral-400 hover:text-white hover:border-red-600/40 hover:bg-neutral-800"
                  }`}
                >
                  {cleanName}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
              Release Year
            </label>
            <span className="text-xs font-bold text-red-500">{year}</span>
          </div>
          <input
            type="range"
            min="1900"
            max={currentYear}
            value={year}
            onChange={(e) => onYearChange(Number(e.target.value))}
            className="custom-slider"
            style={{
              background: `linear-gradient(to right, var(--accent-color) ${yearPercent}%, #2a2a2a ${yearPercent}%)`,
            }}
          />
          <div className="flex justify-between text-[10px] text-neutral-500 mt-2 font-bold">
            <span>1900</span>
            <span>{currentYear}</span>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
              Min Rating
            </label>
            <span className="text-xs font-bold text-red-500 flex items-center gap-1">
              <FaStar size={10} />
              {minRating > 0 ? `${minRating}` : "Any"}
            </span>
          </div>
          <input
            type="range"
            min="0"
            max="10"
            step="0.5"
            value={minRating}
            onChange={(e) => onMinRatingChange(Number(e.target.value))}
            className="custom-slider"
            style={{
              background: `linear-gradient(to right, var(--accent-color) ${ratingPercent}%, #2a2a2a ${ratingPercent}%)`,
            }}
          />
        </div>

        <SelectField
          label="Region"
          value={region}
          options={REGIONS}
          onChange={onRegionChange}
        />

        <SelectField
          label="Content Language"
          value={contentLang}
          options={LANGUAGES}
          onChange={onContentLangChange}
        />

        <button
          type="button"
          onClick={onReset}
          className="w-full py-3 bg-neutral-800/60 hover:bg-red-600 border border-neutral-700/50 hover:border-red-600 text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-all duration-300 shadow-md active:scale-95 flex items-center justify-center gap-2"
        >
          <FaRotateLeft size={11} />
          <span>Reset All Filters</span>
        </button>
      </div>
    </aside>
  );
}
