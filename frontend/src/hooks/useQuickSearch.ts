import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchMulti } from "@movienighthq/tmdb/react";
import { useDebouncedValue } from "./useDebouncedValue";
import type { Movie } from "@/constant/types";

const HISTORY_KEY = "mn_search_history";
const MAX_HISTORY = 5;
const MAX_RESULTS = 8;

function readSearchHistory(): string[] {
  try {
    const saved = localStorage.getItem(HISTORY_KEY);
    return saved ? (JSON.parse(saved) as string[]) : [];
  } catch {
    return [];
  }
}

export function useQuickSearch(isOpen: boolean) {
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [history, setHistory] = useState<string[]>(readSearchHistory);

  const trimmedQuery = query.trim();
  const debouncedQuery = useDebouncedValue(trimmedQuery, 300);

  const { data, isFetching } = useSearchMulti(
    { query: debouncedQuery, page: 1 },
    { enabled: isOpen && debouncedQuery.length > 0 },
  );

  const results = useMemo(
    () => ((data?.results ?? []) as Movie[]).slice(0, MAX_RESULTS),
    [data],
  );

  useEffect(() => {
    if (!isOpen) {
      setQuery("");
      setSelectedIndex(0);
    }
  }, [isOpen]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [results]);

  const saveToHistory = useCallback((term: string) => {
    const clean = term.trim();
    if (!clean) return;
    setHistory((prev) => {
      const updated = [clean, ...prev.filter((h) => h !== clean)].slice(
        0,
        MAX_HISTORY,
      );
      localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
    localStorage.removeItem(HISTORY_KEY);
  }, []);

  return {
    query,
    setQuery,
    results,
    loading: trimmedQuery.length > 0 && (isFetching || trimmedQuery !== debouncedQuery),
    selectedIndex,
    setSelectedIndex,
    history,
    saveToHistory,
    clearHistory,
  };
}
