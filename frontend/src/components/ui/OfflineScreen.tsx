import { useState } from "react";
import { FaRedo } from "react-icons/fa";
import { MdWifiOff } from "react-icons/md";
import AppImage from "@/components/ui/AppImage";

interface OfflineScreenProps {
  onRetry?: () => Promise<boolean | void> | void;
}

export default function OfflineScreen({ onRetry }: OfflineScreenProps) {
  const [checking, setChecking] = useState(false);

  const handleRetry = async () => {
    if (checking || !onRetry) return;
    setChecking(true);
    try {
      await onRetry();
    } finally {
      setTimeout(() => setChecking(false), 600);
    }
  };

  return (
    <div className="fixed inset-0 z-[99999] flex flex-col items-center justify-center overflow-hidden bg-black p-6 text-white">
      <div className="pointer-events-none absolute inset-0 z-0">
        <AppImage
          src="/install_page_background.png"
          alt="Offline Background"
          fill
          className="object-cover object-center opacity-25 brightness-75 grayscale"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/90 via-black/85 to-black" />
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[340px] w-[520px] rounded-full blur-[150px] opacity-20"
          style={{ backgroundColor: "var(--accent-color)" }}
        />
      </div>

      <div className="relative z-20 flex w-full max-w-lg flex-col items-center overflow-hidden rounded-3xl border border-white/12 bg-neutral-950/90 p-8 md:p-10 text-center shadow-2xl backdrop-blur-2xl">
        <div
          className="absolute inset-x-0 top-0 h-1"
          style={{
            background:
              "linear-gradient(90deg, var(--accent-color), transparent)",
          }}
        />

        <div className="relative mb-6">
          <div
            className="flex h-20 w-20 items-center justify-center rounded-2xl border border-white/12 bg-white/[0.04] animate-pulse"
            style={{
              color: "var(--accent-color)",
              boxShadow: "0 0 28px var(--accent-glow)",
            }}
          >
            <MdWifiOff size={36} />
          </div>
        </div>

        <span
          className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.04] px-3.5 py-1 text-[11px] font-bold uppercase tracking-widest text-neutral-300"
          style={{ fontFamily: "var(--font-roboto), sans-serif" }}
        >
          <span
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: "var(--accent-color)" }}
          />
          Connection Lost
        </span>

        <h1 className="text-3xl md:text-4xl font-bold uppercase tracking-wide text-white mb-3 leading-none">
          You&apos;re Offline
        </h1>

        <p
          className="mb-7 w-full rounded-2xl border border-white/10 bg-black/45 p-4 text-xs sm:text-sm leading-relaxed text-neutral-300"
          style={{ fontFamily: "var(--font-roboto), sans-serif" }}
        >
          Movie Night Desktop requires an active internet connection. Please
          check your network and we&apos;ll resume automatically once you&apos;re
          back online.
        </p>

        <button
          type="button"
          onClick={handleRetry}
          disabled={checking}
          className="inline-flex h-11 w-full sm:w-auto items-center justify-center gap-2.5 rounded-xl px-7 text-sm font-bold text-white shadow-lg transition-all hover:opacity-90 disabled:opacity-60 cursor-pointer"
          style={{
            backgroundColor: "var(--accent-color)",
            boxShadow: "0 8px 24px -6px var(--accent-glow)",
            fontFamily: "var(--font-roboto), sans-serif",
          }}
        >
          <FaRedo size={13} className={checking ? "animate-spin" : ""} />
          <span>{checking ? "Checking..." : "Retry Connection"}</span>
        </button>
      </div>
    </div>
  );
}
