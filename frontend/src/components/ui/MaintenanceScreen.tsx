import { useState } from "react";
import { FaExclamationTriangle, FaRedo, FaTools } from "react-icons/fa";
import { MdOutlineMedicalServices } from "react-icons/md";
import AppImage from "@/components/ui/AppImage";

interface MaintenanceScreenProps {
  message?: string;
  onRetry?: () => Promise<void> | void;
}

export default function MaintenanceScreen({
  message = "Movie Night Desktop is currently undergoing scheduled maintenance. Please check back later.",
  onRetry,
}: MaintenanceScreenProps) {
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
      {/* Background Image with Overlay */}
      <div className="pointer-events-none absolute inset-0 z-0">
        <AppImage
          src="/install_page_background.png"
          alt="Maintenance Background"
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

      {/* Main Glassmorphism Content Card */}
      <div className="relative z-20 flex w-full max-w-lg flex-col items-center overflow-hidden rounded-3xl border border-white/12 bg-neutral-950/90 p-8 md:p-10 text-center shadow-2xl backdrop-blur-2xl">
        <div
          className="absolute inset-x-0 top-0 h-1"
          style={{
            background:
              "linear-gradient(90deg, var(--accent-color), transparent)",
          }}
        />

        {/* Animated Badge Icon */}
        <div className="relative mb-6">
          <div
            className="flex h-20 w-20 items-center justify-center rounded-2xl border border-white/12 bg-white/[0.04] animate-pulse"
            style={{
              color: "var(--accent-color)",
              boxShadow: "0 0 28px var(--accent-glow)",
            }}
          >
            <FaTools size={32} />
          </div>
          <div className="absolute -top-2 -right-2 rounded-full bg-amber-500 p-1.5 text-black shadow-md">
            <FaExclamationTriangle size={12} />
          </div>
        </div>

        <span
          className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.04] px-3.5 py-1 text-[11px] font-bold uppercase tracking-widest text-neutral-300"
          style={{ fontFamily: "var(--font-roboto), sans-serif" }}
        >
          <MdOutlineMedicalServices
            size={14}
            style={{ color: "var(--accent-color)" }}
          />
          System Maintenance Active
        </span>

        <h1 className="text-3xl md:text-4xl font-bold uppercase tracking-wide text-white mb-3 leading-none">
          We&apos;ll Be Right Back
        </h1>

        <p
          className="mb-7 w-full rounded-2xl border border-white/10 bg-black/45 p-4 text-xs sm:text-sm leading-relaxed text-neutral-300"
          style={{ fontFamily: "var(--font-roboto), sans-serif" }}
        >
          {message}
        </p>

        {/* Action Button */}
        <button
          type="button"
          onClick={handleRetry}
          disabled={checking}
          className="flex w-full items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
          style={{
            backgroundColor: "var(--accent-color)",
            boxShadow: "0 6px 20px var(--accent-glow)",
            fontFamily: "var(--font-roboto), sans-serif",
          }}
        >
          <FaRedo className={checking ? "animate-spin" : ""} size={13} />
          <span>
            {checking ? "Checking Connection..." : "Check Status Again"}
          </span>
        </button>

        <p
          className="mt-6 text-[11px] font-medium text-neutral-500"
          style={{ fontFamily: "var(--font-roboto), sans-serif" }}
        >
          Movie Night Desktop • Windows Edition
        </p>
      </div>
    </div>
  );
}
