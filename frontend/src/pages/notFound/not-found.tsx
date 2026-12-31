import { FaCompass, FaHome } from "react-icons/fa";
import { Link } from "react-router-dom";
import { routes } from "@/lib/routes";

export default function NotFound() {
  return (
    <div className="relative flex min-h-full w-full items-center justify-center overflow-hidden bg-black px-6 py-16 text-center text-white">
      <div
        className="pointer-events-none absolute h-80 w-80 rounded-full blur-[150px] opacity-20"
        style={{ backgroundColor: "var(--accent-color)" }}
      />

      <div className="relative z-10 w-full max-w-md overflow-hidden rounded-3xl border border-white/12 bg-white/[0.03] p-8 sm:p-10 shadow-2xl backdrop-blur-2xl">
        <div
          className="absolute inset-x-0 top-0 h-1"
          style={{
            background:
              "linear-gradient(90deg, var(--accent-color), transparent)",
          }}
        />

        <p
          className="text-[11px] font-bold uppercase tracking-[0.24em] mb-2"
          style={{
            color: "var(--accent-color)",
            fontFamily: "var(--font-roboto), sans-serif",
          }}
        >
          Error 404
        </p>

        <h1 className="text-6xl sm:text-7xl font-bold tracking-wider text-white leading-none mb-3">
          404
        </h1>

        <h2 className="text-xl sm:text-2xl font-bold uppercase tracking-wide text-neutral-100 mb-2">
          Page Not Found
        </h2>

        <p
          className="text-xs sm:text-sm text-neutral-400 leading-relaxed mb-7"
          style={{ fontFamily: "var(--font-roboto), sans-serif" }}
        >
          The page or title you&apos;re looking for doesn&apos;t exist or may
          have been moved.
        </p>

        <div
          className="flex flex-wrap items-center justify-center gap-3"
          style={{ fontFamily: "var(--font-roboto), sans-serif" }}
        >
          <Link
            to={routes.home()}
            className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs sm:text-sm font-semibold text-white transition-opacity hover:opacity-90"
            style={{
              backgroundColor: "var(--accent-color)",
              boxShadow: "0 4px 16px var(--accent-glow)",
            }}
          >
            <FaHome size={14} />
            <span>Go Home</span>
          </Link>

          <Link
            to={routes.explore()}
            className="inline-flex items-center gap-2 rounded-xl border border-white/12 bg-white/[0.04] hover:bg-white/10 px-5 py-2.5 text-xs sm:text-sm font-semibold text-neutral-200 hover:text-white transition-colors"
          >
            <FaCompass size={14} style={{ color: "var(--accent-color)" }} />
            <span>Explore Catalog</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
