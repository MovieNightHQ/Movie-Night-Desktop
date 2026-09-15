import { 
  FaFistRaised, 
  FaTheaterMasks, 
  FaUserFriends, 
  FaGhost, 
  FaMountain, 
  FaLaughSquint, 
  FaMask, 
  FaFileAlt, 
  FaMagic, 
  FaHistory, 
  FaMusic, 
  FaHeart, 
  FaRocket, 
  FaTv, 
  FaSkull, 
  FaFlag, 
  FaHatCowboy, 
  FaSearch,
  FaRedditAlien,
  FaGithub,
  FaDiscord,
  FaLinkedin,
  FaCheckCircle,
  FaList,
  FaTimesCircle,
  FaClock,
  FaPlayCircle
} from "react-icons/fa";
import { MdAnimation } from "react-icons/md";
import { LuTrendingUp, LuFlame, LuStar, LuCalendar, LuPlay } from "react-icons/lu";

// ─── Site URL ────────────────────────────────────────────────────────────────
export const siteUrl = "https://mymovienight.vercel.app";

// ─── TMDB Base URLs ───────────────────────────────────────────────────────────
export const tmdbBaseUrl = "https://api.themoviedb.org/3";
export const backdropUrl = "https://image.tmdb.org/t/p/w1280";
export const posterUrl = "https://image.tmdb.org/t/p/w500";
export const posterUrl780 = "https://image.tmdb.org/t/p/w780";
export const profileUrl = "https://image.tmdb.org/t/p/h632";
export const thumbnailUrl = "https://image.tmdb.org/t/p/w92";
export const reviewUrl = "https://image.tmdb.org/t/p/w200"
// ─── YouTube Embed ────────────────────────────────────────────────────────────
export const youtubeEmbedUrl = "https://www.youtube.com/embed/";

// ─── IP Geolocation Providers ────────────────────────────────────────────────
export const ipProviders = {
  ipwho: "https://ipwho.is/",
  ipapi: "https://ipapi.co/json/",
  extremeIp: "https://extreme-ip-lookup.com/json/",
  cloudflare: "https://cloudflare.com/cdn-cgi/trace",
} as const;

// ─── Regions ──────────────────────────────────────────────────────────────────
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

// ─── Genre Map ────────────────────────────────────────────────────────────────
export const GENRE_MAP: Record<string, number> = {
  action: 28,
  adventure: 12,
  animation: 16,
  comedy: 35,
  crime: 80,
  documentary: 99,
  drama: 18,
  family: 10751,
  fantasy: 14,
  history: 36,
  horror: 27,
  music: 10402,
  mystery: 9648,
  romance: 10749,
  science_fiction: 878,
  "sci-fi": 878,
  tv_movie: 10770,
  thriller: 53,
  war: 10752,
  western: 37,
};

export const navigationLinks = [
  { href: "/", label: "Home" },
  { href: "/explore", label: "Discover" },
  { href: "/nightguide", label: "Night Guide" },
  { href: "/about", label: "About" },
];

export const discoverLinks = [
  { href: "/category?cat=trending", label: "Trending" },
  { href: "/category?cat=top_rated", label: "Top Rated" },
  { href: "/category?cat=popular", label: "Popular" },
  { href: "/category?cat=upcoming", label: "Upcoming" },
  { href: "/category?cat=now_playing", label: "Now Playing" },
];

export const socialMedia = [
  { href: "https://www.linkedin.com/in/abdalla-omran-388572361/", icon: FaLinkedin, label: "Linkedin" },
  { href: "https://github.com/Abdo-omran2206", icon: FaGithub , label: "Github " },
  { href: "https://www.reddit.com/r/myMovieNight/", icon: FaRedditAlien  , label: "Reddit" },
  { href: "https://discord.gg/yep7xvZj", icon: FaDiscord, label: "Discord" },
];

export const categories = [
  { name: "Trending", icon: LuTrendingUp, href: "/category?cat=trending" },
  { name: "Popular", icon: LuFlame, href: "/category?cat=popular" },
  { name: "Top Rated", icon: LuStar, href: "/category?cat=top_rated" },
  { name: "Upcoming", icon: LuCalendar, href: "/category?cat=upcoming" },
  { name: "Now Playing", icon: LuPlay, href: "/category?cat=now_playing" },
];

export const genres = [
  { name: "Action", icon: FaFistRaised, href: "/category?cat=action" },
  { name: "Adventure", icon: FaMountain, href: "/category?cat=adventure" },
  { name: "Animation", icon: MdAnimation, href: "/category?cat=animation" },
  { name: "Comedy", icon: FaLaughSquint, href: "/category?cat=comedy" },
  { name: "Crime", icon: FaMask, href: "/category?cat=crime" },
  { name: "Documentary", icon: FaFileAlt, href: "/category?cat=documentary" },
  { name: "Drama", icon: FaTheaterMasks, href: "/category?cat=drama" },
  { name: "Family", icon: FaUserFriends, href: "/category?cat=family" },
  { name: "Fantasy", icon: FaMagic, href: "/category?cat=fantasy" },
  { name: "History", icon: FaHistory, href: "/category?cat=history" },
  { name: "Horror", icon: FaGhost, href: "/category?cat=horror" },
  { name: "Music", icon: FaMusic, href: "/category?cat=music" },
  { name: "Mystery", icon: FaSearch, href: "/category?cat=mystery" },
  { name: "Romance", icon: FaHeart, href: "/category?cat=romance" },
  { name: "Science Fiction", icon: FaRocket, href: "/category?cat=science-fiction" },
  { name: "TV Movie", icon: FaTv, href: "/category?cat=tv-movie" },
  { name: "Thriller", icon: FaSkull, href: "/category?cat=thriller" },
  { name: "War", icon: FaFlag, href: "/category?cat=war" },
  { name: "Western", icon: FaHatCowboy, href: "/category?cat=western" },
];


export const SORT_OPTIONS = [
  { label: "Popularity", value: "popularity.desc" },
  { label: "Release Date", value: "primary_release_date.desc" },
  { label: "Vote Average", value: "vote_average.desc" },
  { label: "Vote Count", value: "vote_count.desc" },
];

export const REGIONS = [
  { label: "All Regions", value: "" },
  { label: "United States", value: "US" },
  { label: "United Kingdom", value: "GB" },
  { label: "Japan", value: "JP" },
  { label: "South Korea", value: "KR" },
  { label: "France", value: "FR" },
  { label: "Germany", value: "DE" },
  { label: "Spain", value: "ES" },
  { label: "Italy", value: "IT" },
  { label: "China", value: "CN" },
  { label: "India", value: "IN" },
  { label: "Egypt", value: "EG" },
];

export const LANGUAGES = [
  { label: "All Languages", value: "" },
  { label: "English", value: "en" },
  { label: "Japanese", value: "ja" },
  { label: "Korean", value: "ko" },
  { label: "French", value: "fr" },
  { label: "German", value: "de" },
  { label: "Spanish", value: "es" },
  { label: "Arabic", value: "ar" },
  { label: "Chinese", value: "zh" },
  { label: "Hindi", value: "hi" },
  { label: "Russian", value: "ru" },
];

export const STATUS = [
  { name: "All", icon: FaList },
  { name: "Completed", icon: FaCheckCircle },
  { name: "Watching", icon: FaPlayCircle },
  { name: "Watch Later", icon: FaClock },
  { name: "Dropped", icon: FaTimesCircle },
];


export const MAINSECTIONS = [
  // Trending / Popular
  {
    endpoint: "/movie/popular",
    title: "Popular Movies",
    slug: "popular",
  },
  {
    endpoint: "/tv/popular",
    title: "Popular TV Shows",
    slug: "popular",
  },
  // Top Rated
  {
    endpoint: "/movie/top_rated",
    title: "Top Rated Movies",
    slug: "top_rated",
  },
  {
    endpoint: "/tv/top_rated",
    title: "Top Rated TV Shows",
    slug: "top_rated",
  },
  {
    endpoint: "/movie/now_playing",
    title: "Now Playing Movies",
    slug: "now_playing",
  },
  {
    endpoint: "/tv/now_playing",
    title: "Now Playing TV Shows",
    slug: "now_playing",
  },
  {
    endpoint: "/tv/airing_today",
    title: "Airing Today TV Shows",
    slug: "airing_today",
  },
  {
    endpoint: "/movie/upcoming",
    title: "Coming Soon Movies",
    slug: "upcoming",
  },
  {
    endpoint: "/tv/on_the_air",
    title: "Coming Soon TV Shows",
    slug: "on_the_air",
  },

  // Critically Acclaimed
  {
    endpoint: "/discover/movie?vote_average.gte=7.5&vote_count.gte=1000",
    title: "Critically Acclaimed Movies",
    slug: "top_rated",
  },

  // Genres
  {
    endpoint: "/discover/movie?with_genres=28",
    title: "Action Movies",
    slug: "action",
  },
  {
    endpoint: "/discover/movie?with_genres=35",
    title: "Comedy Movies",
    slug: "comedy",
  },
];
