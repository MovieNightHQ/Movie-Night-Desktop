import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTMDB } from "@movienighthq/tmdb/react";
import type { Movie } from "@/constant/types";
import { scrollMainToTop } from "@/lib/scroll";

interface DiscoverResponse {
  results?: Movie[];
  total_pages?: number;
  total_results?: number;
}

export type ExploreMediaType = "movie" | "tv";

export function useExploreCatalog() {
  const tmdb = useTMDB();
  const currentYear = new Date().getFullYear();

  const [mediaType, setMediaType] = useState<ExploreMediaType>("movie");
  const [year, setYear] = useState<number>(currentYear);
  const [minRating, setMinRating] = useState<number>(0);
  const [selectedGenres, setSelectedGenres] = useState<number[]>([]);
  const [region, setRegion] = useState("");
  const [contentLang, setContentLang] = useState("");
  const [sortBy, setSortBy] = useState("popularity.desc");
  const [page, setPage] = useState(1);

  const queryParams = useMemo(() => {
    const params: Record<string, string | number> = {
      page,
      sort_by: sortBy,
    };

    if (region) params.region = region;
    if (contentLang) params.with_original_language = contentLang;
    if (selectedGenres.length > 0) params.with_genres = selectedGenres.join(",");
    if (minRating > 0) params["vote_average.gte"] = minRating;

    if (year < currentYear) {
      if (mediaType === "movie") {
        params.primary_release_year = year;
      } else {
        params.first_air_date_year = year;
      }
    }

    return params;
  }, [mediaType, year, minRating, selectedGenres, region, contentLang, sortBy, page, currentYear]);

  const { data, isLoading } = useQuery({
    queryKey: ["tmdb", "discover", mediaType, queryParams],
    queryFn: () =>
      tmdb.request<DiscoverResponse>({
        method: "GET",
        path: `/discover/${mediaType}`,
        access: "public",
        query: queryParams,
        supportsLanguage: true,
        supportsRegion: true,
      }),
    staleTime: 1000 * 60 * 5,
  });

  useEffect(() => {
    scrollMainToTop();
  }, [mediaType, year, minRating, selectedGenres, region, contentLang, sortBy, page]);

  const toggleGenre = (id: number) => {
    setSelectedGenres((prev) =>
      prev.includes(id) ? prev.filter((g) => g !== id) : [...prev, id],
    );
    setPage(1);
  };

  const resetFilters = () => {
    setYear(currentYear);
    setMinRating(0);
    setSelectedGenres([]);
    setRegion("");
    setContentLang("");
    setSortBy("popularity.desc");
    setPage(1);
  };

  const updateMediaType = (next: ExploreMediaType) => {
    setMediaType(next);
    setPage(1);
  };

  const activeFilterCount =
    selectedGenres.length +
    (minRating > 0 ? 1 : 0) +
    (year < currentYear ? 1 : 0) +
    (region !== "" ? 1 : 0) +
    (contentLang !== "" ? 1 : 0) +
    (sortBy !== "popularity.desc" ? 1 : 0);

  return {
    currentYear,
    mediaType,
    setMediaType: updateMediaType,
    year,
    setYear: (val: number) => {
      setYear(val);
      setPage(1);
    },
    minRating,
    setMinRating: (val: number) => {
      setMinRating(val);
      setPage(1);
    },
    selectedGenres,
    toggleGenre,
    region,
    setRegion: (val: string) => {
      setRegion(val);
      setPage(1);
    },
    contentLang,
    setContentLang: (val: string) => {
      setContentLang(val);
      setPage(1);
    },
    sortBy,
    setSortBy: (val: string) => {
      setSortBy(val);
      setPage(1);
    },
    page,
    setPage,
    resetFilters,
    activeFilterCount,
    results: data?.results ?? [],
    totalPages: Math.min(data?.total_pages ?? 1, 500),
    totalResults: data?.total_results ?? 0,
    loading: isLoading,
  };
}
