"use client";
import { useEffect, useState } from "react";
import Image from "next/image";

export default function SplashScreen() {
  const [show, setShow] = useState<boolean>(false);
  const [fadeOut, setFadeOut] = useState<boolean>(false);

  useEffect(() => {
    // Only run on browser client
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
      <div className="absolute w-[500px] h-[500px] bg-red-600/15 rounded-full blur-[140px] pointer-events-none animate-pulse" />

      <div className="relative flex flex-col items-center gap-6 z-10 px-4 text-center">
        {/* Animated Icon Container */}
        <div className="relative flex items-center justify-center w-24 h-24 sm:w-28 sm:h-28">
          <div className="absolute inset-0 rounded-3xl bg-red-600/20 border border-red-600/40 animate-ping opacity-75" />
          <div className="relative w-full h-full rounded-3xl bg-neutral-950 border border-red-600/60 shadow-[0_0_50px_rgba(220,38,38,0.4)] flex items-center justify-center p-4">
            <Image
              src="/favicon.png"
              alt="Movie Night"
              width={72}
              height={72}
              className="object-contain drop-shadow-[0_0_12px_rgba(220,38,38,0.8)]"
              priority
            />
          </div>
        </div>

        {/* Title & Tagline */}
        <div className="flex flex-col items-center gap-1.5">
          <h1
            className="text-5xl sm:text-7xl font-black uppercase tracking-[0.2em] text-white leading-none drop-shadow-[0_4px_20px_rgba(0,0,0,0.8)]"
            style={{ fontFamily: "var(--font-bebas)" }}
          >
            Movie <span className="text-red-600">Night</span>
          </h1>
          <p className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.3em] text-neutral-400">
            Desktop Cinema Edition
          </p>
        </div>

        {/* Progress Bar Loader */}
        <div className="w-44 sm:w-56 h-1 bg-neutral-900 rounded-full overflow-hidden border border-neutral-800/80 mt-2">
          <div className="h-full bg-gradient-to-r from-red-700 via-red-500 to-rose-500 rounded-full animate-splash-progress" />
        </div>
      </div>

      <style jsx global>{`
        @keyframes splash-progress {
          0% {
            width: 0%;
          }
          50% {
            width: 70%;
          }
          100% {
            width: 100%;
          }
        }
        .animate-splash-progress {
          animation: splash-progress 1.6s cubic-bezier(0.4, 0, 0.2, 1) forwards;
        }
      `}</style>
    </div>
  );
}
