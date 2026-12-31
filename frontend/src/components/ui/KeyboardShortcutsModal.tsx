import { useEffect } from "react";
import { createPortal } from "react-dom";
import { FaKeyboard, FaXmark } from "react-icons/fa6";

type KeyboardShortcutsModalProps = {
  isOpen: boolean;
  onClose: () => void;
};

const SHORTCUTS = [
  { keys: ["Ctrl", "K"], description: "Open Quick Search Palette" },
  { keys: ["Shift", "H"], description: "Navigate to Home Page" },
  { keys: ["Shift", "E"], description: "Navigate to Explore Catalog" },
  { keys: ["Shift", "P"], description: "Navigate to Public Playlists" },
  { keys: ["Shift", "N"], description: "Open NightGuide AI" },
  { keys: ["Shift", "A"], description: "Navigate to Account / Dashboard" },
  { keys: ["Shift", "I"], description: "Navigate to About Page" },
  { keys: ["Alt", "← / →"], description: "Navigate Back / Forward" },
  { keys: ["F5"], description: "Refresh Application View" },
  { keys: ["?"], description: "Open Keyboard Shortcuts Guide" },
  { keys: ["Esc"], description: "Close Active Modal / Overlay" },
];

export default function KeyboardShortcutsModal({
  isOpen,
  onClose,
}: KeyboardShortcutsModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      onClick={onClose}
      className="fixed inset-0 z-[9995] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md animate-in fade-in duration-150"
      style={{ fontFamily: "var(--font-roboto), sans-serif" }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-white/15 bg-neutral-950/95 shadow-2xl backdrop-blur-2xl"
      >
        <div
          className="pointer-events-none absolute -top-24 -left-24 h-48 w-48 rounded-full blur-3xl opacity-20"
          style={{ backgroundColor: "var(--accent-color)" }}
        />

        {/* Header */}
        <div className="relative z-10 flex items-center justify-between border-b border-white/10 bg-white/[0.02] px-6 py-4">
          <div className="flex items-center gap-3">
            <span
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5"
              style={{ color: "var(--accent-color)" }}
            >
              <FaKeyboard size={17} />
            </span>
            <div>
              <h3 className="text-lg font-bold tracking-wide text-white leading-tight">
                Desktop Keybindings
              </h3>
              <p className="text-xs text-neutral-400 mt-0.5">
                Navigate Movie Night Desktop without touching your mouse
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close shortcuts modal"
            className="rounded-full p-2 text-neutral-400 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
          >
            <FaXmark size={15} />
          </button>
        </div>

        {/* List */}
        <div className="relative z-10 p-6 space-y-2 max-h-[60vh] overflow-y-auto custom-scrollbar">
          {SHORTCUTS.map((sc) => (
            <div
              key={sc.description}
              className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-2.5 transition-colors hover:border-white/20"
            >
              <span className="text-xs sm:text-[13px] font-medium text-neutral-200">
                {sc.description}
              </span>
              <div className="flex items-center gap-1.5 shrink-0">
                {sc.keys.map((k) => (
                  <kbd
                    key={k}
                    className="rounded-lg border border-white/15 bg-black/60 px-2.5 py-1 text-[11px] font-mono font-bold text-white"
                  >
                    {k}
                  </kbd>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="relative z-10 flex justify-end border-t border-white/10 bg-black/30 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl px-5 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90 cursor-pointer"
            style={{
              backgroundColor: "var(--accent-color)",
              boxShadow: "0 4px 14px var(--accent-glow)",
            }}
          >
            Got it
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
