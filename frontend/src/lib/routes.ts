export const routes = {
  home: () => "/",
  explore: () => "/explore",
  search: (query?: string) =>
    query ? `/search?q=${encodeURIComponent(query)}` : "/search",
  category: (
    cat: string | number,
    opts?: { type?: "movie" | "tv"; page?: number },
  ) => {
    const params = new URLSearchParams();
    if (opts?.page && opts.page > 1) params.set("page", String(opts.page));
    if (opts?.type && opts.type !== "movie") params.set("type", opts.type);
    const qs = params.toString();
    return `/category/${cat}${qs ? `?${qs}` : ""}`;
  },
  movie: (encodedId: string) => `/movie/${encodedId}`,
  movieCast: (encodedId: string) => `/movie/${encodedId}/cast`,
  moviePlayer: (encodedId: string) => `/movie/${encodedId}/player`,
  tv: (encodedId: string) => `/tv/${encodedId}`,
  tvCast: (encodedId: string) => `/tv/${encodedId}/cast`,
  tvSeason: (encodedId: string, season: string | number) =>
    `/tv/${encodedId}/season/${season}`,
  tvPlayer: (
    encodedId: string,
    season: string | number = 1,
    ep: string | number = 1,
  ) => `/tv/${encodedId}/player/${season}/${ep}`,
  actor: (encodedId: string) => `/actor/${encodedId}`,
  login: () => "/account/login",
  signup: () => "/account/signup",
  forgotPassword: () => "/account/forgot-password",
  dashboard: () => "/dashboard",
  dashboardBookmarks: () => "/dashboard/bookmark",
  dashboardPlaylists: () => "/dashboard/playlist",
  dashboardPlaylist: (id: string) => `/dashboard/playlist/${id}`,
  playlists: () => "/playlist",
  playlist: (id: string) => `/playlist/${id}`,
  playlistShare: (token: string) => `/playlist/share/${token}`,
  nightguide: () => "/nightguide",
  downloads: () => "/downloads",
  about: () => "/about",
};
