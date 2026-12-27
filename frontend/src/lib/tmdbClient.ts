import { createTMDB } from "@movienighthq/tmdb";

const rawToken =
  import.meta.env.VITE_TMDB_ACCESS_TOKEN ||
  import.meta.env.VITE_TMDB_API_KEY ||
  import.meta.env.NEXT_PUBLIC_TMDB_API_KEY ||
  "";

const tmdbToken = rawToken.trim();
const isJwtToken = tmdbToken.includes(".");

function createNormalizedFetch(apiKey?: string): typeof globalThis.fetch {
  return (input, init) => {
    const rawUrl =
      typeof input === "string"
        ? input
        : input instanceof URL
          ? input.toString()
          : input.url;

    const url = new URL(rawUrl, "https://api.themoviedb.org");
    if (!url.pathname.startsWith("/3/") && !url.pathname.startsWith("/4/")) {
      url.pathname = `/3${url.pathname.startsWith("/") ? "" : "/"}${url.pathname}`;
    }
    if (apiKey) {
      url.searchParams.set("api_key", apiKey);
    }
    return globalThis.fetch(url.toString(), init);
  };
}

export const tmdbClient = createTMDB({
  ...(tmdbToken
    ? isJwtToken
      ? {
          accessToken: tmdbToken,
          baseUrl: "https://api.themoviedb.org",
          fetch: createNormalizedFetch(),
        }
      : {
          baseUrl: "https://api.themoviedb.org",
          fetch: createNormalizedFetch(tmdbToken),
        }
    : { baseUrl: "/api/tmdb" }),
  language: "en-US",
  region: "US",
});
