import {
  FaFileAlt,
  FaFistRaised,
  FaFlag,
  FaGhost,
  FaHatCowboy,
  FaHeart,
  FaHistory,
  FaLaughSquint,
  FaMagic,
  FaMask,
  FaMountain,
  FaMusic,
  FaRocket,
  FaSearch,
  FaSkull,
  FaTheaterMasks,
  FaTv,
  FaUserFriends,
} from "react-icons/fa";
import { MdAnimation } from "react-icons/md";

// ─── YouTube Embed ────────────────────────────────────────────────────────────
export const youtubeEmbedUrl = "https://www.youtube.com/embed/";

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

export const genres = [
  { name: "Action", icon: FaFistRaised, href: "/category/action" },
  { name: "Adventure", icon: FaMountain, href: "/category/adventure" },
  { name: "Animation", icon: MdAnimation, href: "/category/animation" },
  { name: "Comedy", icon: FaLaughSquint, href: "/category/comedy" },
  { name: "Crime", icon: FaMask, href: "/category/crime" },
  { name: "Documentary", icon: FaFileAlt, href: "/category/documentary" },
  { name: "Drama", icon: FaTheaterMasks, href: "/category/drama" },
  { name: "Family", icon: FaUserFriends, href: "/category/family" },
  { name: "Fantasy", icon: FaMagic, href: "/category/fantasy" },
  { name: "History", icon: FaHistory, href: "/category/history" },
  { name: "Horror", icon: FaGhost, href: "/category/horror" },
  { name: "Music", icon: FaMusic, href: "/category/music" },
  { name: "Mystery", icon: FaSearch, href: "/category/mystery" },
  { name: "Romance", icon: FaHeart, href: "/category/romance" },
  { name: "Science Fiction", icon: FaRocket, href: "/category/science-fiction" },
  { name: "TV Movie", icon: FaTv, href: "/category/tv-movie" },
  { name: "Thriller", icon: FaSkull, href: "/category/thriller" },
  { name: "War", icon: FaFlag, href: "/category/war" },
  { name: "Western", icon: FaHatCowboy, href: "/category/western" },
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

export const MAINSECTIONS = [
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
  {
    endpoint: "/discover/movie?vote_average.gte=7.5&vote_count.gte=1000",
    title: "Critically Acclaimed Movies",
    slug: "top_rated",
  },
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
