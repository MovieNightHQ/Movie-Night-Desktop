import { useState } from "react";
import { FaDownload, FaRedo } from "react-icons/fa";
import { LuSparkles } from "react-icons/lu";
import AppImage from "@/components/ui/AppImage";
import {
  CURRENT_APP_VERSION,
  type VersionConfig,
} from "@/services/configService";

interface ForceUpdateScreenProps {
  version: VersionConfig;
  onRetry?: () => Promise<void> | void;
}

export default function ForceUpdateScreen({
  version,
  onRetry,
}: ForceUpdateScreenProps) {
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
      {/* Background */}
      <div className="pointer-events-none absolute inset-0 z-0">
        <AppImage
          src="/install_page_background.png"
          alt="Update Background"
          fill
          className="object-cover object-center opacity-25 brightness-75"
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

        <div
          className="mb-6 flex h-20 w-20 items-center justify-center rounded-2xl border border-white/12 bg-white/[0.04]"
          style={{
            color: "var(--accent-color)",
            boxShadow: "0 0 28px var(--accent-glow)",
          }}
        >
          <FaDownload size={30} />
        </div>

        <span
          className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.04] px-3.5 py-1 text-[11px] font-bold uppercase tracking-widest text-neutral-300"
          style={{ fontFamily: "var(--font-roboto), sans-serif" }}
        >
          <LuSparkles size={13} style={{ color: "var(--accent-color)" }} />
          Update Required
        </span>

        <h1 className="text-3xl md:text-4xl font-bold uppercase tracking-wide text-white mb-3 leading-none">
          New Version Available
        </h1>

        {/* Version Comparison Pills */}
        <div
          className="mb-4 flex flex-wrap items-center justify-center gap-2 text-xs"
          style={{ fontFamily: "var(--font-roboto), sans-serif" }}
        >
          <span className="rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 text-neutral-400">
            Current:{" "}
            <strong className="font-mono text-white">
              v{CURRENT_APP_VERSION}
            </strong>
          </span>
          <span className="rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 text-neutral-400">
            Minimum:{" "}
            <strong className="font-mono text-neutral-200">
              v{version.min}
            </strong>
          </span>
          <span
            className="rounded-lg border border-white/15 bg-white/[0.06] px-2.5 py-1 font-semibold"
            style={{ color: "var(--accent-color)" }}
          >
            Latest: <span className="font-mono">v{version.latest}</span>
          </span>
        </div>

        <p
          className="mb-5 text-xs sm:text-sm leading-relaxed text-neutral-300"
          style={{ fontFamily: "var(--font-roboto), sans-serif" }}
        >
          Your installed build is no longer supported. Please download the
          latest release to continue using Movie Night Desktop.
        </p>

        {version.releaseNotes && (
          <p
            className="mb-6 w-full rounded-2xl border border-white/10 bg-black/45 p-4 text-left text-xs leading-relaxed text-neutral-300 whitespace-pre-line"
            style={{ fontFamily: "var(--font-roboto), sans-serif" }}
          >
            {version.releaseNotes}
          </p>
        )}

        <div
          className="flex w-full flex-col sm:flex-row items-center justify-center gap-2.5"
          style={{ fontFamily: "var(--font-roboto), sans-serif" }}
        >
          <a
            href={version.downloadUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-full items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90"
            style={{
              backgroundColor: "var(--accent-color)",
              boxShadow: "0 6px 20px var(--accent-glow)",
            }}
          >
            <FaDownload size={13} />
            <span>Download v{version.latest}</span>
          </a>

          {onRetry && (
            <button
              type="button"
              onClick={handleRetry}
              disabled={checking}
              className="flex w-full sm:w-auto shrink-0 items-center justify-center gap-2 rounded-xl border border-white/12 bg-white/[0.05] px-5 py-3 text-sm font-semibold text-neutral-200 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-50 cursor-pointer"
            >
              <FaRedo className={checking ? "animate-spin" : ""} size={12} />
              <span>{checking ? "Checking..." : "Recheck"}</span>
            </button>
          )}
        </div>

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
