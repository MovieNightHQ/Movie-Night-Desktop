import {
  FaFilm,
  FaUsers,
  FaDesktop,
  FaKeyboard,
  FaSearch,
  FaPalette,
} from "react-icons/fa";
import { MdMovieFilter, MdSupportAgent } from "react-icons/md";

export const features = [
  {
    icon: MdMovieFilter,
    title: "Vast Film & TV Library",
    desc: "Access thousands of movies and TV series spanning every genre, classic era, and regional release powered by TMDB.",
  },
  {
    icon: FaSearch,
    title: "Quick Search Palette (Ctrl+K)",
    desc: "Instantly query titles, actors, and TV shows from anywhere in the app with keyboard hotkeys and real-time history.",
  },
  {
    icon: MdSupportAgent,
    title: "Night Guide AI",
    desc: "Intelligent AI assistant powered by Google Gemini tailored to suggest movies and shows matching your mood.",
  },
  {
    icon: FaPalette,
    title: "Custom Accent Themes",
    desc: "Personalize your desktop experience with 5 vibrant theme accents (Red, Blue, Emerald, Amber, Purple) with glowing visuals.",
  },
  {
    icon: FaKeyboard,
    title: "Global Desktop Hotkeys",
    desc: "Navigate seamlessly with shortcuts like Shift+H (Home), Shift+E (Explore), Shift+P (Playlists), Shift+N (NightGuide), and Shift+A (Account).",
  },
  {
    icon: FaUsers,
    title: "Cast & Crew Biographies",
    desc: "In-depth filmographies, bios, birthplaces, and related works for thousands of actors and crew members.",
  },
];

export const stats = [
  { value: "1M+", label: "Movies & TV Shows", icon: FaFilm },
  { value: "500K+", label: "Actor & Crew Profiles", icon: FaUsers },
  { value: "5", label: "Accent Themes", icon: FaPalette },
  { value: "100%", label: "Native Windows App", icon: FaDesktop },
];

export const techStack = [
  {
    name: "React 19 + Vite",
    desc: "Fast SPA Bundle & Modern Hooks",
    category: "Frontend",
  },
  {
    name: "TypeScript",
    desc: "End-to-End Type Safety",
    category: "Language",
  },
  {
    name: "Tailwind CSS v4",
    desc: "Dynamic Accent Theme Engine",
    category: "Styling",
  },
  {
    name: "TanStack Query",
    desc: "Smart Caching & Background Sync",
    category: "State & Data",
  },
  {
    name: "Zustand",
    desc: "Persisted Preferences & Chat Store",
    category: "State & Data",
  },
  {
    name: "Python 3.10+",
    desc: "Native Windows Shell Host",
    category: "Desktop Shell",
  },
  {
    name: "PyWebView",
    desc: "Edge Chromium Engine",
    category: "Desktop Shell",
  },
  {
    name: "TMDB API",
    desc: "Live Movie & TV Data Provider",
    category: "Data Source",
  },
  { name: "Supabase", desc: "Auth, Playlists & Edge AI", category: "Backend" },
  {
    name: "Google Gemini",
    desc: "AI Engine Powering NightGuide",
    category: "AI Assistant",
  },
];

export const shortcuts = [
  { keys: ["Ctrl", "K"], action: "Open Quick Search Modal" },
  { keys: ["Shift", "H"], action: "Navigate to Home Page" },
  { keys: ["Shift", "E"], action: "Navigate to Explore Catalog" },
  { keys: ["Shift", "P"], action: "Navigate to Public Playlists" },
  { keys: ["Shift", "N"], action: "Open NightGuide AI" },
  { keys: ["Shift", "A"], action: "Navigate to Account / Dashboard" },
  { keys: ["Shift", "I"], action: "Navigate to About Page" },
  { keys: ["?"], action: "Toggle Keyboard Shortcuts Guide" },
  { keys: ["F5"], action: "Refresh Application View" },
];

export const faqs = [
  {
    q: "Is Movie Night Desktop completely free?",
    a: "Yes. Movie Night Desktop is 100% free with no paywalls, hidden fees, or mandatory subscriptions.",
  },
  {
    q: "How is Movie Night Desktop built?",
    a: "It is built with React 19, TypeScript, and Vite, hosted inside a high-performance Python PyWebView native container, and packaged as a standalone Windows desktop app.",
  },
  {
    q: "How does the NightGuide AI assistant work?",
    a: "NightGuide supports both our secure MovieNight AI Edge service and your own Google Gemini API key with an optional personal taste prompt.",
  },
  {
    q: "Where does the movie and TV data come from?",
    a: "All metadata, posters, backdrops, and cast details are fetched in real-time from The Movie Database (TMDB) API.",
  },
  {
    q: "How do custom accent themes work?",
    a: "You can change theme colors instantly from the desktop status tray in the sidebar or tray controls. Your selected theme persists across restarts.",
  },
  {
    q: "Does my login state persist when I restart the app?",
    a: "Yes! Movie Night Desktop saves its execution port and local storage securely in your AppData directory so your Supabase session stays logged in.",
  },
];
