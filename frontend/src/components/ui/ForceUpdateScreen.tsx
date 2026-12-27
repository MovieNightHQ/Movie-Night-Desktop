import { useState } from "react";
import { FaDownload, FaRedo } from "react-icons/fa";
import { LuSparkles } from "react-icons/lu";
import AppImage from "@/components/ui/AppImage";
import { CURRENT_APP_VERSION, type VersionConfig } from "@/services/configService";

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
    <div className="fixed inset-0 z-[99999] bg-black text-white flex flex-col items-center justify-center p-6 selection:bg-red-600 selection:text-white font-sans overflow-hidden">
      <div className="absolute inset-0 z-0 pointer-events-none">
        <AppImage
          src="/install_page_background.png"
          alt="Update Background"
          fill
          className="object-cover object-center opacity-35 filter brightness-75 contrast-125"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/90 via-black/80 to-black/95 z-10" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-red-600/15 rounded-full blur-[140px] z-10" />
      </div>

      <div className="relative z-20 max-w-lg w-full bg-neutral-900/90 border border-neutral-800 rounded-3xl p-8 md:p-10 text-center shadow-2xl backdrop-blur-2xl flex flex-col items-center">
        <div className="w-20 h-20 rounded-2xl bg-red-600/20 border border-red-700/50 flex items-center justify-center text-red-500 shadow-xl shadow-red-950/60 mb-6">
          <FaDownload size={32} />
        </div>

        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest bg-red-950/70 border border-red-800/60 text-red-400 mb-4">
          <LuSparkles size={14} />
          Update Required
        </span>

        <h1 className="text-4xl md:text-5xl font-extrabold font-bebas tracking-wide text-white mb-3 leading-none">
          New Version Available
        </h1>

        <div className="w-12 h-1 bg-red-600 rounded-full mb-5" />

        <p className="text-gray-300 text-sm md:text-base leading-relaxed font-light mb-4">
          Your current version (<span className="font-mono text-white">v{CURRENT_APP_VERSION}</span>) is no longer supported.
          Please update to <span className="font-mono text-red-400">v{version.latest}</span> (minimum{" "}
          <span className="font-mono text-neutral-300">v{version.min}</span>) to continue.
        </p>

        {version.releaseNotes && (
          <p className="w-full text-gray-300 text-xs md:text-sm leading-relaxed mb-6 bg-black/40 border border-neutral-800/80 p-4 rounded-xl text-left whitespace-pre-line">
            {version.releaseNotes}
          </p>
        )}

        <div className="flex flex-col sm:flex-row gap-3 w-full justify-center mt-2">
          <a
            href={version.downloadUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-3.5 px-6 rounded-xl font-bold text-sm bg-gradient-to-r from-red-600 via-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white transition-all transform hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-red-950/70 flex items-center justify-center gap-2"
          >
            <FaDownload size={14} />
            Download v{version.latest}
          </a>

          {onRetry && (
            <button
              type="button"
              onClick={handleRetry}
              disabled={checking}
              className="sm:w-auto py-3.5 px-5 rounded-xl font-semibold text-sm bg-neutral-800 hover:bg-neutral-700 text-neutral-200 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <FaRedo className={checking ? "animate-spin" : ""} size={13} />
              {checking ? "Checking..." : "Recheck"}
            </button>
          )}
        </div>

        <p className="text-xs text-gray-500 mt-6 font-mono">
          Movie Night Desktop • Windows Edition
        </p>
      </div>
    </div>
  );
}
