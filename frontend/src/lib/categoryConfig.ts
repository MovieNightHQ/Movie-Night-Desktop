import { GENRE_MAP } from "@/constant/main";

export interface CategoryInfo {
  endpoint: string;
  title: string;
}

const STANDARD_CATEGORIES: Record<
  string,
  { movieEndpoint: string; tvEndpoint: string; label: string }
> = {
  popular: {
    movieEndpoint: "/movie/popular",
    tvEndpoint: "/tv/popular",
    label: "Popular",
  },
  top_rated: {
    movieEndpoint: "/movie/top_rated",
    tvEndpoint: "/tv/top_rated",
    label: "Top Rated",
  },
  now_playing: {
    movieEndpoint: "/movie/now_playing",
    tvEndpoint: "/tv/on_the_air",
    label: "Now Playing",
  },
  upcoming: {
    movieEndpoint: "/movie/upcoming",
    tvEndpoint: "/tv/on_the_air",
    label: "Upcoming",
  },
  airing_today: {
    movieEndpoint: "/movie/now_playing",
    tvEndpoint: "/tv/airing_today",
    label: "Airing Today",
  },
  on_the_air: {
    movieEndpoint: "/movie/upcoming",
    tvEndpoint: "/tv/on_the_air",
    label: "On The Air",
  },
  trending: {
    movieEndpoint: "/trending/movie/week",
    tvEndpoint: "/trending/tv/week",
    label: "Trending",
  },
};

function formatSlugTitle(slug: string) {
  return slug
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

export function getCategoryInfo(
  slug: string,
  mediaType: "movie" | "tv" | string,
): CategoryInfo {
  const normalized = slug.trim().toLowerCase();
  const isTv = mediaType === "tv";
  const suffix = isTv ? "TV Shows" : "Movies";

  if (STANDARD_CATEGORIES[normalized]) {
    const entry = STANDARD_CATEGORIES[normalized];
    return {
      endpoint: isTv ? entry.tvEndpoint : entry.movieEndpoint,
      title: `${entry.label} ${suffix}`,
    };
  }

  const genreId = GENRE_MAP[normalized];
  if (genreId) {
    return {
      endpoint: `/discover/${isTv ? "tv" : "movie"}?with_genres=${genreId}`,
      title: `${formatSlugTitle(normalized)} ${suffix}`,
    };
  }

  return {
    endpoint: isTv ? "/tv/popular" : "/movie/popular",
    title: normalized ? `${formatSlugTitle(normalized)} ${suffix}` : `Popular ${suffix}`,
  };
}
