import {
  LuCalendar,
  LuFlame,
  LuPlay,
  LuStar,
  LuTrendingUp,
} from "react-icons/lu";

export const ipProviders = {
  ipwho: "https://ipwho.is/",
  ipapi: "https://ipapi.co/json/",
  extremeIp: "https://extreme-ip-lookup.com/json/",
  cloudflare: "https://cloudflare.com/cdn-cgi/trace",
} as const;

export const regions: Record<string, string> = {
  EG: "Egypt",
  US: "USA",
  GB: "UK",
  SA: "Saudi Arabia",
  AE: "UAE",
  FR: "France",
  DE: "Germany",
  CA: "Canada",
  AU: "Australia",
  IT: "Italy",
  ES: "Spain",
};

export const categories = [
  { name: "Trending", icon: LuTrendingUp, href: "/category/trending" },
  { name: "Popular", icon: LuFlame, href: "/category/popular" },
  { name: "Top Rated", icon: LuStar, href: "/category/top_rated" },
  { name: "Upcoming", icon: LuCalendar, href: "/category/upcoming" },
  { name: "Now Playing", icon: LuPlay, href: "/category/now_playing" },
];
