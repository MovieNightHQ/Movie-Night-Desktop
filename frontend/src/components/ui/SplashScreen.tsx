import { useEffect, useState } from "react";
import AppImage from "@/components/ui/AppImage";

export default function SplashScreen() {
  const [show, setShow] = useState<boolean>(false);
  const [fadeOut, setFadeOut] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const hasSeen = sessionStorage.getItem("movie_night_splash_shown");
    if (!hasSeen) {
      setShow(true);

      const fadeTimer = setTimeout(() => {
        setFadeOut(true);
      }, 1600);

      const removeTimer = setTimeout(() => {
        setShow(false);
        sessionStorage.setItem("movie_night_splash_shown", "true");
      }, 2100);

      return () => {
        clearTimeout(fadeTimer);
        clearTimeout(removeTimer);
      };
    }
  }, []);

  if (!show) return null;

  return (
    <div
      className={`fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-black text-white select-none transition-opacity duration-500 ease-out ${
        fadeOut ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      {/* Background Radial Glow */}
      <div
        className="pointer-events-none absolute h-[460px] w-[460px] rounded-full blur-[150px] opacity-20 animate-pulse"
        style={{ backgroundColor: "var(--accent-color)" }}
      />

      <div className="relative z-10 flex flex-col items-center gap-6 px-4 text-center">
        {/* Animated Icon Container */}
        <div className="relative flex h-24 w-24 items-center justify-center sm:h-28 sm:w-28">
          <div
            className="absolute inset-0 rounded-3xl border animate-ping opacity-30"
            style={{
              backgroundColor: "var(--accent-color)",
              borderColor: "var(--accent-color)",
            }}
          />
          <div
            className="relative flex h-full w-full items-center justify-center rounded-3xl border border-white/15 bg-neutral-950 p-4"
            style={{ boxShadow: "0 0 44px var(--accent-glow)" }}
          >
            <AppImage
              src="/favicon.png"
              alt="Movie Night"
              width={72}
              height={72}
              className="object-contain"
              priority
            />
          </div>
        </div>

        {/* Title & Tagline */}
        <div className="flex flex-col items-center gap-2">
          <h1 className="text-5xl sm:text-6xl font-bold uppercase tracking-[0.18em] text-white leading-none">
            Movie <span style={{ color: "var(--accent-color)" }}>Night</span>
          </h1>
          <p
            className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.28em] text-neutral-400"
            style={{ fontFamily: "var(--font-roboto), sans-serif" }}
          >
            Desktop Cinema Edition
          </p>
        </div>

        {/* Progress Bar Loader */}
        <div className="mt-1 h-1 w-44 sm:w-56 overflow-hidden rounded-full border border-white/10 bg-white/[0.06]">
          <div
            className="h-full rounded-full animate-splash-progress"
            style={{ backgroundColor: "var(--accent-color)" }}
          />
        </div>
      </div>
    </div>
  );
}
