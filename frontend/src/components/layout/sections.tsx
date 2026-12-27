import SectionRow from "@/components/layout/SectionRow";
import type { SectionProps } from "@/constant/types";
import { useSectionMovies } from "@/hooks/useSectionMovies";
import { routes } from "@/lib/routes";

function getSeeAllHref(endpoint: string, slug?: string) {
  if (!slug) return null;
  const isTv =
    endpoint.startsWith("/tv") ||
    endpoint.includes("/tv/") ||
    endpoint.includes("discover/tv") ||
    endpoint.includes("/trending/tv");
  return routes.category(slug, isTv ? { type: "tv" } : undefined);
}

export default function Section({ endpoint, title, slug }: SectionProps) {
  const { data: movies = [] } = useSectionMovies(endpoint);

  if (!movies.length) return null;

  return (
    <SectionRow
      title={title}
      movies={movies}
      seeAllHref={getSeeAllHref(endpoint, slug)}
    />
  );
}
