import { useState } from "react";
import {
  FaChevronDown,
  FaDesktop,
  FaDiscord,
  FaDownload,
  FaGithub,
  FaGlobe,
  FaHeart,
  FaKeyboard,
  FaPlayCircle,
  FaRocket,
} from "react-icons/fa";
import { IoSparkles } from "react-icons/io5";
import { Link } from "react-router-dom";
import AppImage from "@/components/ui/AppImage";
import {
  faqs,
  features,
  shortcuts,
  stats,
  techStack,
} from "@/constant/about.constant";
import { routes } from "@/lib/routes";
import { CURRENT_APP_VERSION } from "@/services/configService";
import { useAppConfigStore } from "@/store/useAppConfigStore";

export default function AboutPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const config = useAppConfigStore((state) => state.config);
  const updateAvailable = useAppConfigStore((state) => state.updateAvailable);

  const communityLinks = [
    {
      label: "Official Website",
      desc: "Browse Movie Night on the web",
      href: config.links.website,
      icon: FaGlobe,
    },
    {
      label: "GitHub Repository",
      desc: "Source code, issues & releases",
      href: config.links.github,
      icon: FaGithub,
    },
    {
      label: "Discord Community",
      desc: "Support, feedback & watch parties",
      href: config.links.support,
      icon: FaDiscord,
    },
    {
      label: "Latest Release",
      desc: `Download v${config.version.latest || CURRENT_APP_VERSION}`,
      href: config.version.downloadUrl,
      icon: FaDownload,
    },
  ].filter((item) => Boolean(item.href));

  return (
    <div className="relative min-h-screen bg-black text-white overflow-x-hidden">
      {/* Subtle Ambient Backdrop */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <AppImage
          src="/install_page_background.png"
          alt="Cinematic Background"
          fill
          className="object-cover object-center opacity-25 brightness-75"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/85 via-black/80 to-black" />
        <div
          className="absolute -top-32 left-1/2 -translate-x-1/2 h-96 w-[720px] rounded-full blur-[160px] opacity-20"
          style={{ backgroundColor: "var(--accent-color)" }}
        />
      </div>

      <main className="relative z-10 mx-auto max-w-6xl px-8 md:px-12 py-12 space-y-16">
        {/* Hero */}
        <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03] px-6 py-12 md:px-12 md:py-16 text-center backdrop-blur-2xl shadow-2xl">
          <div
            className="pointer-events-none absolute -bottom-24 right-1/4 h-56 w-56 rounded-full blur-[110px] opacity-20"
            style={{ backgroundColor: "var(--accent-color)" }}
          />

          <div
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-neutral-200 mb-6"
            style={{ fontFamily: "var(--font-roboto), sans-serif" }}
          >
            <FaDesktop size={12} style={{ color: "var(--accent-color)" }} />
            <span>About Movie Night Desktop</span>
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-wide uppercase leading-[1.08] text-white mb-5">
            Cinema Experience On Your{" "}
            <span style={{ color: "var(--accent-color)" }}>Windows Desktop</span>
          </h1>

          <p
            className="mx-auto max-w-2xl text-sm sm:text-base text-neutral-300 leading-relaxed mb-8"
            style={{ fontFamily: "var(--font-roboto), sans-serif" }}
          >
            Movie Night Desktop is a sleek cinema companion for film &amp; TV
            enthusiasts — featuring real-time TMDB metadata, actor filmographies,
            instant keyboard search, NightGuide AI recommendations, playlists,
            and dynamic accent themes.
          </p>

          <div
            className="flex flex-wrap items-center justify-center gap-3"
            style={{ fontFamily: "var(--font-roboto), sans-serif" }}
          >
            <Link
              to={routes.home()}
              className="inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-white transition-all hover:opacity-90 active:scale-[0.98]"
              style={{
                backgroundColor: "var(--accent-color)",
                boxShadow: "0 6px 22px var(--accent-glow)",
              }}
            >
              <FaPlayCircle size={16} />
              <span>Start Exploring</span>
            </Link>

            {config.features.nightGuide && (
              <Link
                to={routes.nightguide()}
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] hover:bg-white/10 px-6 py-3 text-sm font-semibold text-neutral-200 hover:text-white transition-colors"
              >
                <IoSparkles size={16} style={{ color: "var(--accent-color)" }} />
                <span>Ask NightGuide AI</span>
              </Link>
            )}
          </div>
        </section>

        {/* Stats */}
        <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {stats.map((s) => {
            const Icon = s.icon;
            return (
              <div
                key={s.label}
                className="group rounded-2xl border border-white/10 bg-white/[0.03] p-5 text-center backdrop-blur-xl transition-all hover:border-white/20 hover:bg-white/[0.05]"
              >
                <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 transition-transform group-hover:scale-110">
                  <Icon size={17} style={{ color: "var(--accent-color)" }} />
                </div>
                <p className="text-3xl font-bold tracking-wide text-white">
                  {s.value}
                </p>
                <p
                  className="mt-1 text-xs sm:text-[13px] font-medium text-neutral-400"
                  style={{ fontFamily: "var(--font-roboto), sans-serif" }}
                >
                  {s.label}
                </p>
              </div>
            );
          })}
        </section>

        {/* Purpose */}
        <section className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8 md:p-10 backdrop-blur-xl flex flex-col md:flex-row items-start md:items-center gap-6">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/5">
            <FaHeart size={28} style={{ color: "var(--accent-color)" }} />
          </div>
          <div>
            <span
              className="text-[11px] font-bold uppercase tracking-widest block mb-1"
              style={{
                color: "var(--accent-color)",
                fontFamily: "var(--font-roboto), sans-serif",
              }}
            >
              Our Purpose
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-wide uppercase text-white mb-2">
              Crafted for Movie Buffs, Powered by Modern Tech
            </h2>
            <p
              className="text-sm sm:text-[15px] leading-relaxed text-neutral-300"
              style={{ fontFamily: "var(--font-roboto), sans-serif" }}
            >
              Discovering great movies and series shouldn&apos;t feel slow or
              cluttered. Movie Night Desktop brings together TMDB metadata,
              trailers, cast histories, AI recommendations, and custom accent
              themes inside a fast native Windows experience.
            </p>
          </div>
        </section>

        {/* Core Capabilities */}
        <section className="space-y-6">
          <SectionHeader
            eyebrow="Core Capabilities"
            title="Everything You Need for Movie Night"
            subtitle="Built for a fast desktop workflow — command palette, customizable themes, AI assistant, and global keyboard hotkeys."
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {features.map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className="group rounded-2xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-xl transition-all duration-200 hover:-translate-y-0.5 hover:border-white/25 hover:bg-white/[0.05]"
                >
                  <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/5">
                    <Icon size={20} style={{ color: "var(--accent-color)" }} />
                  </div>
                  <h3
                    className="text-base font-semibold text-white mb-2"
                    style={{ fontFamily: "var(--font-roboto), sans-serif" }}
                  >
                    {f.title}
                  </h3>
                  <p
                    className="text-xs sm:text-[13px] leading-relaxed text-neutral-400"
                    style={{ fontFamily: "var(--font-roboto), sans-serif" }}
                  >
                    {f.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Keyboard Shortcuts */}
        <section className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8 backdrop-blur-xl space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <SectionHeader
              eyebrow="Desktop Efficiency"
              title="Keyboard Hotkeys"
            />
            <span
              className="inline-flex items-center gap-2 self-start sm:self-auto rounded-xl border border-white/10 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-neutral-300"
              style={{ fontFamily: "var(--font-roboto), sans-serif" }}
            >
              <FaKeyboard size={13} style={{ color: "var(--accent-color)" }} />
              <span>Instant Access</span>
            </span>
          </div>

          <div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
            style={{ fontFamily: "var(--font-roboto), sans-serif" }}
          >
            {shortcuts.map((sc) => (
              <div
                key={sc.action}
                className="flex flex-col justify-between gap-3 rounded-xl border border-white/10 bg-black/40 p-4 hover:border-white/20 transition-colors"
              >
                <p className="text-xs text-neutral-300 font-medium">
                  {sc.action}
                </p>
                <div className="flex items-center gap-1.5">
                  {sc.keys.map((k) => (
                    <kbd
                      key={k}
                      className="rounded-md border border-white/15 bg-white/[0.06] px-2 py-1 text-[11px] font-mono font-bold text-white"
                    >
                      {k}
                    </kbd>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Tech Stack */}
        <section className="space-y-6">
          <SectionHeader
            eyebrow="Architecture & Stack"
            title="Powered by Modern Technologies"
            subtitle="React 19 + TypeScript + Vite bundled inside a native Python PyWebView desktop shell."
          />

          <div
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3"
            style={{ fontFamily: "var(--font-roboto), sans-serif" }}
          >
            {techStack.map((tech) => (
              <div
                key={tech.name}
                className="flex flex-col justify-between rounded-2xl border border-white/10 bg-white/[0.03] p-4 hover:border-white/20 transition-colors"
              >
                <div>
                  <span
                    className="block text-[10px] font-bold uppercase tracking-wider mb-1"
                    style={{ color: "var(--accent-color)" }}
                  >
                    {tech.category}
                  </span>
                  <p className="text-sm font-semibold text-white">{tech.name}</p>
                </div>
                <p className="mt-2 text-xs text-neutral-400 leading-snug">
                  {tech.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* FAQ Accordion */}
        <section className="space-y-6">
          <SectionHeader
            eyebrow="Got Questions?"
            title="Frequently Asked Questions"
          />

          <div
            className="grid grid-cols-1 md:grid-cols-2 gap-3 items-start"
            style={{ fontFamily: "var(--font-roboto), sans-serif" }}
          >
            {faqs.map((faq, i) => {
              const isOpen = openFaq === i;
              return (
                <div
                  key={faq.q}
                  className="rounded-2xl border border-white/10 bg-white/[0.03] overflow-hidden transition-colors hover:border-white/20"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : i)}
                    className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left cursor-pointer"
                  >
                    <span className="text-sm font-semibold text-white">
                      {faq.q}
                    </span>
                    <FaChevronDown
                      size={12}
                      className={`shrink-0 text-neutral-400 transition-transform duration-200 ${
                        isOpen ? "rotate-180 text-white" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-white/10 px-5 py-3.5 text-xs sm:text-[13px] leading-relaxed text-neutral-300">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* App Build & Remote Config Status */}
        <section className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8 backdrop-blur-xl space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <SectionHeader
              eyebrow="Application Info"
              title="Build & Release Status"
            />
            <div
              className="flex flex-wrap items-center gap-2"
              style={{ fontFamily: "var(--font-roboto), sans-serif" }}
            >
              <span className="rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-neutral-200">
                Installed: <strong className="text-white">v{CURRENT_APP_VERSION}</strong>
              </span>
              <span className="rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-neutral-200">
                Latest: <strong className="text-white">v{config.version.latest || CURRENT_APP_VERSION}</strong>
              </span>
              {updateAvailable && config.version.downloadUrl ? (
                <a
                  href={config.version.downloadUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold text-white transition-opacity hover:opacity-90"
                  style={{ backgroundColor: "var(--accent-color)" }}
                >
                  <FaDownload size={11} />
                  <span>Update Available</span>
                </a>
              ) : (
                <span className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-400">
                  Up to date
                </span>
              )}
            </div>
          </div>

          {config.version.releaseNotes && (
            <p
              className="rounded-2xl border border-white/10 bg-black/40 px-4 py-3 text-xs sm:text-[13px] leading-relaxed text-neutral-300"
              style={{ fontFamily: "var(--font-roboto), sans-serif" }}
            >
              {config.version.releaseNotes}
            </p>
          )}

          {config.updatedAt && (
            <p
              className="text-[11px] text-neutral-500"
              style={{ fontFamily: "var(--font-roboto), sans-serif" }}
            >
              Config synced: {config.updatedAt}
            </p>
          )}
        </section>

        {/* Community */}
        <section className="space-y-6">
          <SectionHeader eyebrow="Stay Connected" title="Join Our Community" />

          <div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
            style={{ fontFamily: "var(--font-roboto), sans-serif" }}
          >
            {communityLinks.map((social) => {
              const Icon = social.icon;
              return (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4 transition-all hover:border-white/25 hover:bg-white/[0.06]"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-neutral-200 transition-colors group-hover:text-white">
                    <Icon size={20} style={{ color: "var(--accent-color)" }} />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-white truncate">
                      {social.label}
                    </h3>
                    <p className="text-xs text-neutral-400 truncate">
                      {social.desc}
                    </p>
                  </div>
                </a>
              );
            })}
          </div>
        </section>

        {/* CTA Footer */}
        <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03] p-8 sm:p-12 text-center backdrop-blur-xl">
          <div
            className="pointer-events-none absolute -top-20 right-1/4 h-48 w-48 rounded-full blur-[110px] opacity-20"
            style={{ backgroundColor: "var(--accent-color)" }}
          />
          <FaRocket
            size={30}
            className="mx-auto mb-4"
            style={{ color: "var(--accent-color)" }}
          />
          <h2 className="text-3xl sm:text-4xl font-bold tracking-wide uppercase text-white mb-3">
            Ready for Movie Night?
          </h2>
          <p
            className="mx-auto max-w-lg text-sm sm:text-[15px] text-neutral-300 mb-7"
            style={{ fontFamily: "var(--font-roboto), sans-serif" }}
          >
            Explore thousands of movies, chat with NightGuide AI, customize your
            accent theme, and build your personal watchlist.
          </p>
          <div
            className="flex flex-wrap justify-center gap-3"
            style={{ fontFamily: "var(--font-roboto), sans-serif" }}
          >
            <Link
              to={routes.home()}
              className="rounded-xl px-6 py-3 text-sm font-semibold text-white transition-all hover:opacity-90"
              style={{
                backgroundColor: "var(--accent-color)",
                boxShadow: "0 6px 22px var(--accent-glow)",
              }}
            >
              Browse Movies &amp; Shows
            </Link>
            {config.features.nightGuide && (
              <Link
                to={routes.nightguide()}
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] hover:bg-white/10 px-6 py-3 text-sm font-semibold text-neutral-200 hover:text-white transition-colors"
              >
                <IoSparkles size={16} style={{ color: "var(--accent-color)" }} />
                <span>Open NightGuide AI</span>
              </Link>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

function SectionHeader({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <span
        className="mt-1 h-9 w-1 rounded-full shrink-0 shadow-[0_0_10px_var(--accent-glow)]"
        style={{ backgroundColor: "var(--accent-color)" }}
      />
      <div>
        <span
          className="block text-[11px] font-bold uppercase tracking-widest mb-0.5"
          style={{
            color: "var(--accent-color)",
            fontFamily: "var(--font-roboto), sans-serif",
          }}
        >
          {eyebrow}
        </span>
        <h2 className="text-2xl sm:text-3xl font-bold tracking-wide uppercase text-white">
          {title}
        </h2>
        {subtitle && (
          <p
            className="mt-1.5 max-w-2xl text-xs sm:text-sm text-neutral-400"
            style={{ fontFamily: "var(--font-roboto), sans-serif" }}
          >
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
}
