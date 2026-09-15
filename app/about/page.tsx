import Image from "next/image";
import { socialMedia } from "@/constant/main";
import Link from "next/link";
import {
  FaFilm,
  FaStar,
  FaTv,
  FaUsers,
  FaRocket,
  FaHeart,
  FaDesktop,
  FaQuestionCircle,
  FaPlayCircle,
  FaCompass,
  FaKeyboard,
  FaSearch,
  FaPalette,
} from "react-icons/fa";
import { MdMovieFilter, MdOutlineExplore, MdSupportAgent } from "react-icons/md";

const features = [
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
    desc: "Navigate seamlessly with shortcuts like Shift+H (Home), Shift+E (Explore), Shift+P (Playlists), and Shift+A (About).",
  },
  {
    icon: FaUsers,
    title: "Cast & Crew Biographies",
    desc: "In-depth filmographies, bios, birthplaces, and related works for thousands of actors and crew members.",
  },
];

const stats = [
  { value: "1M+", label: "Movies & TV Shows", icon: FaFilm },
  { value: "500K+", label: "Actor & Crew Profiles", icon: FaUsers },
  { value: "5", label: "Accent Themes", icon: FaPalette },
  { value: "100%", label: "Native Windows App", icon: FaDesktop },
];

const techStack = [
  { name: "Next.js 16", desc: "React Framework & App Router", category: "Frontend" },
  { name: "React 19", desc: "UI Library & Dynamic Components", category: "Frontend" },
  { name: "Tailwind CSS v4", desc: "Dynamic Accent Theme Engine", category: "Styling" },
  { name: "Python 3.10+", desc: "Native Windows Shell Host", category: "Desktop Shell" },
  { name: "PyWebView", desc: "Edge Chromium Engine", category: "Desktop Shell" },
  { name: "PyInstaller", desc: "Single-File .EXE Packaging", category: "Distribution" },
  { name: "Inno Setup 6", desc: "Professional Windows Installer", category: "Distribution" },
  { name: "TMDB API", desc: "Live Movie & TV Data Provider", category: "Data Source" },
  { name: "Supabase", desc: "Cloud Sync & User Auth", category: "Backend" },
  { name: "Google Gemini", desc: "AI Engine Powering Night Guide", category: "AI Assistant" },
];

const shortcuts = [
  { keys: ["Ctrl", "K"], action: "Open Quick Search Modal" },
  { keys: ["Shift", "H"], action: "Navigate to Home Page" },
  { keys: ["Shift", "E"], action: "Navigate to Explore Catalog" },
  { keys: ["Shift", "P"], action: "Navigate to Playlists & Bookmarks" },
  { keys: ["Shift", "A"], action: "Navigate to About Page" },
  { keys: ["?"], action: "Toggle Keyboard Shortcuts Guide" },
  { keys: ["F11"], action: "Toggle Native Fullscreen Mode" },
  { keys: ["F5"], action: "Refresh Application View" },
];

const faqs = [
  {
    q: "Is Movie Night Desktop completely free?",
    a: "Yes. Movie Night Desktop is 100% free with no paywalls, hidden fees, or mandatory subscriptions.",
  },
  {
    q: "How is Movie Night Desktop built?",
    a: "It is built with Next.js 16 exported statically and hosted inside a high-performance Python PyWebView native container, bundled into a standalone Windows .exe.",
  },
  {
    q: "How does the Night Guide AI assistant work?",
    a: "Night Guide uses Google's Gemini AI model to analyze your watch mood, genre preferences, or natural language prompts and deliver tailored recommendations.",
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

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-black text-white flex flex-col font-sans selection:bg-red-600 selection:text-white relative">
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <Image
          src="/install_page_background.png"
          alt="Cinematic Background"
          fill
          className="object-cover object-center opacity-60 filter brightness-90 contrast-105"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/60 to-black/90 z-10" />
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[700px] h-[400px] bg-red-600/20 rounded-full blur-[150px] z-10" />
        <div className="absolute bottom-10 right-10 w-[450px] h-[300px] bg-red-900/20 rounded-full blur-[130px] z-10" />
      </div>

      <main className="grow relative z-20 pt-8 pb-20">
        {/* Hero Section */}
        <section className="relative py-16 overflow-hidden">
          <div className="relative z-10 max-w-4xl mx-auto px-4 text-center">
            <span className="inline-flex items-center gap-2 text-red-400 text-xs font-bold uppercase tracking-[0.25em] mb-6 px-4 py-1.5 rounded-full border border-red-800/60 bg-black/70 backdrop-blur-md shadow-lg shadow-red-950/40">
              <FaDesktop size={12} />
              About Movie Night Desktop
            </span>

            <h1 className="text-5xl md:text-7xl font-extrabold font-bebas tracking-wider mb-6 leading-tight drop-shadow-md">
              Cinema Experience On Your <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 via-red-600 to-rose-400">
                Windows Desktop
              </span>
            </h1>

            <p className="text-gray-200 text-lg md:text-xl leading-relaxed max-w-2xl mx-auto mb-10 font-light drop-shadow">
              Movie Night Desktop is a cinema-inspired application for film & TV enthusiasts.
              Enjoy real-time metadata, actor biographies, instant keyboard search, AI recommendations, and custom accent themes in a lightweight native app.
            </p>

            <div className="flex flex-wrap gap-4 justify-center">
              <Link
                href="/home"
                className="bg-gradient-to-r from-red-600 via-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white px-8 py-3.5 rounded-full font-bold text-base transition-all transform hover:scale-105 active:scale-95 shadow-xl shadow-red-950/70 flex items-center gap-2"
              >
                <FaPlayCircle size={18} /> Start Exploring
              </Link>
              <Link
                href="/nightguide"
                className="border border-neutral-700 hover:border-neutral-400 text-gray-200 hover:text-white px-8 py-3.5 rounded-full font-bold text-base transition-all bg-black/60 backdrop-blur-md flex items-center gap-2"
              >
                <MdSupportAgent size={20} className="text-red-500" /> Ask Night Guide
              </Link>
            </div>
          </div>
        </section>

        {/* Stats Grid */}
        <section className="max-w-5xl mx-auto px-4 my-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {stats.map((s) => {
              const Icon = s.icon;
              return (
                <div
                  key={s.label}
                  className="bg-neutral-900/70 border border-neutral-800 rounded-2xl p-6 text-center hover:border-red-700/60 transition-all duration-300 backdrop-blur-xl shadow-lg group"
                >
                  <div className="w-10 h-10 mx-auto mb-3 rounded-xl bg-red-600/15 border border-red-800/40 flex items-center justify-center text-red-500 group-hover:scale-110 transition-transform">
                    <Icon size={18} />
                  </div>
                  <p className="text-4xl font-bold font-bebas text-red-500 tracking-wide mb-1">
                    {s.value}
                  </p>
                  <p className="text-gray-300 text-sm font-medium">{s.label}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Purpose Section */}
        <section className="max-w-5xl mx-auto px-4 my-16">
          <div className="bg-neutral-900/80 border border-red-900/40 rounded-3xl p-8 md:p-12 flex flex-col md:flex-row gap-8 items-center backdrop-blur-xl shadow-2xl">
            <div className="shrink-0 w-20 h-20 rounded-2xl bg-red-600/20 border border-red-700/50 flex items-center justify-center text-red-500 shadow-lg shadow-red-950/50">
              <FaHeart size={36} />
            </div>
            <div>
              <span className="text-red-400 text-xs font-bold uppercase tracking-widest mb-1 block">
                Our Purpose
              </span>
              <h2 className="text-3xl md:text-4xl font-bold font-bebas tracking-wide text-white mb-3">
                Crafted for Movie Buffs, Powered by Modern Tech
              </h2>
              <p className="text-gray-200 leading-relaxed text-base md:text-lg font-light">
                Discovering great movies and series shouldn&apos;t feel slow or overwhelming. Movie Night Desktop brings together comprehensive TMDB metadata, trailers, cast histories, AI recommendations, and custom accent themes into a seamless single-file Windows desktop application.
              </p>
            </div>
          </div>
        </section>

        {/* Capabilities Grid */}
        <section className="max-w-5xl mx-auto px-4 my-16">
          <div className="text-center mb-12">
            <span className="text-red-400 text-xs font-bold uppercase tracking-widest block mb-2">
              Core Capabilities
            </span>
            <h2 className="text-4xl md:text-5xl font-bold font-bebas tracking-wide text-white mb-3">
              Everything You Need for Movie Night
            </h2>
            <p className="text-gray-300 text-base max-w-xl mx-auto font-light">
              Built for a fast desktop workflow — command palette, customizable themes, AI assistant, and global keyboard hotkeys.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className="group bg-neutral-900/70 border border-neutral-800 rounded-2xl p-6 hover:border-red-600/60 transition-all duration-300 backdrop-blur-xl transform hover:-translate-y-1 shadow-lg"
                >
                  <div className="w-12 h-12 rounded-xl bg-red-600/15 border border-red-800/40 flex items-center justify-center mb-4 group-hover:bg-red-600/30 transition-colors">
                    <Icon size={22} className="text-red-500" />
                  </div>
                  <h3 className="text-white font-bold text-lg mb-2">{f.title}</h3>
                  <p className="text-gray-300 text-sm leading-relaxed font-light">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Desktop Keyboard Shortcuts Cheat Sheet */}
        <section className="max-w-5xl mx-auto px-4 my-16">
          <div className="bg-neutral-900/80 border border-neutral-800 rounded-3xl p-8 md:p-12 backdrop-blur-xl shadow-xl">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8 gap-4">
              <div>
                <span className="text-red-400 text-xs font-bold uppercase tracking-widest block mb-1">
                  Desktop Efficiency
                </span>
                <h2 className="text-3xl md:text-4xl font-bold font-bebas tracking-wide text-white">
                  Keyboard Hotkeys Cheat Sheet
                </h2>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-neutral-800 border border-neutral-700 text-gray-300 flex items-center gap-1.5">
                <FaKeyboard className="text-red-500" /> Instant Access
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {shortcuts.map((sc, idx) => (
                <div
                  key={idx}
                  className="bg-black/50 border border-neutral-800 rounded-xl p-4 flex flex-col justify-between hover:border-neutral-700 transition-colors"
                >
                  <p className="text-gray-300 text-xs font-medium mb-3">{sc.action}</p>
                  <div className="flex items-center gap-1.5">
                    {sc.keys.map((k, ki) => (
                      <kbd
                        key={ki}
                        className="px-2 py-1 text-xs font-mono font-bold bg-neutral-800 text-red-400 border border-neutral-700 rounded shadow"
                      >
                        {k}
                      </kbd>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Tech Stack Breakdown */}
        <section className="max-w-5xl mx-auto px-4 my-16">
          <div className="text-center mb-10">
            <span className="text-red-400 text-xs font-bold uppercase tracking-widest block mb-2">
              Architecture & Stack
            </span>
            <h2 className="text-4xl md:text-5xl font-bold font-bebas tracking-wide text-white mb-3">
              Powered by Next-Gen Technologies
            </h2>
            <p className="text-gray-300 text-base max-w-xl mx-auto font-light">
              A high-performance stack combining Next.js 16 static export with a native Python PyWebView shell.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {techStack.map((tech) => (
              <div
                key={tech.name}
                className="bg-neutral-900/70 border border-neutral-800 rounded-xl p-4 text-center hover:border-red-700/60 transition-colors backdrop-blur-md flex flex-col justify-between"
              >
                <div>
                  <span className="text-[10px] font-bold text-red-400 uppercase tracking-wider block mb-1">
                    {tech.category}
                  </span>
                  <p className="text-white font-bold text-sm mb-1">{tech.name}</p>
                </div>
                <p className="text-gray-400 text-xs font-light mt-2">{tech.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* FAQ Section */}
        <section className="max-w-5xl mx-auto px-4 my-16">
          <div className="text-center mb-10">
            <span className="text-red-400 text-xs font-bold uppercase tracking-widest block mb-2">
              Got Questions?
            </span>
            <h2 className="text-4xl md:text-5xl font-bold font-bebas tracking-wide text-white mb-3">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {faqs.map((faq, i) => (
              <div
                key={i}
                className="bg-neutral-900/80 border border-neutral-800 rounded-2xl p-6 backdrop-blur-md"
              >
                <h4 className="text-white font-bold text-lg mb-2 flex items-center gap-2">
                  <FaQuestionCircle className="text-red-500 shrink-0" size={18} />
                  {faq.q}
                </h4>
                <p className="text-gray-300 text-sm leading-relaxed pl-7 font-light">{faq.a}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Social Links */}
        <section className="max-w-5xl mx-auto px-4 my-16">
          <div className="text-center mb-10">
            <span className="text-red-400 text-xs font-bold uppercase tracking-widest block mb-2">
              Stay Connected
            </span>
            <h2 className="text-4xl md:text-5xl font-bold font-bebas tracking-wide text-white mb-3">
              Join Our Community
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {socialMedia.map((social) => {
              const Icon = social.icon;
              return (
                <Link
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group bg-neutral-900/70 border border-neutral-800 rounded-2xl p-6 flex flex-col items-center text-center hover:border-red-600/60 transition-all duration-300 backdrop-blur-md"
                >
                  <div className="w-14 h-14 rounded-2xl bg-black/60 flex items-center justify-center mb-4 group-hover:bg-red-600/20 group-hover:text-red-500 transition-colors">
                    <Icon size={26} />
                  </div>
                  <h3 className="text-white font-bold text-lg mb-1 group-hover:text-red-500 transition-colors">
                    {social.label}
                  </h3>
                  <p className="text-gray-400 text-xs">Connect with us on {social.label}</p>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Call To Action */}
        <section className="max-w-4xl mx-auto px-4 my-16 text-center">
          <div className="bg-neutral-900/80 border border-neutral-800 rounded-3xl p-10 md:p-14 shadow-2xl relative overflow-hidden backdrop-blur-xl">
            <div className="absolute top-0 right-0 w-64 h-64 bg-red-600/15 rounded-full blur-3xl pointer-events-none" />
            <FaRocket size={38} className="text-red-500 mx-auto mb-5" />
            <h2 className="text-4xl md:text-5xl font-bold font-bebas tracking-wide text-white mb-4">
              Ready for Movie Night?
            </h2>
            <p className="text-gray-200 text-lg mb-8 max-w-lg mx-auto font-light">
              Explore thousands of movies, chat with Night Guide AI, customize your accent theme, and build your collection.
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              <Link
                href="/home"
                className="bg-gradient-to-r from-red-600 via-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white px-10 py-4 rounded-full font-bold text-lg transition-all transform hover:scale-105 active:scale-95 shadow-xl shadow-red-950/70"
              >
                Browse Catalog
              </Link>
              <Link
                href="/nightguide"
                className="border border-neutral-700 hover:border-neutral-400 text-gray-200 hover:text-white px-8 py-4 rounded-full font-bold text-lg transition-all bg-black/60 backdrop-blur-sm flex items-center gap-2"
              >
                <MdSupportAgent size={22} className="text-red-500" /> Open Night Guide
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
