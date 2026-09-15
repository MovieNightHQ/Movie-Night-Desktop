"use client";
import { FaXmark, FaKeyboard } from "react-icons/fa6";

type KeyboardShortcutsModalProps = {
  isOpen: boolean;
  onClose: () => void;
};

const SHORTCUTS = [
  { keys: ["Ctrl", "K"], description: "Open Quick Search Palette" },
  { keys: ["Shift", "H"], description: "Navigate to Home Page" },
  { keys: ["Shift", "E"], description: "Navigate to Explore Catalog" },
  { keys: ["Shift", "P"], description: "Navigate to Playlists" },
  { keys: ["Shift", "A"], description: "Navigate to Account / Dashboard" },
  { keys: ["?"], description: "Open Keyboard Shortcuts Guide" },
  { keys: ["Esc"], description: "Close Active Modal / Overlay" },
];

export default function KeyboardShortcutsModal({
  isOpen,
  onClose,
}: KeyboardShortcutsModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[9995] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-neutral-950 border border-neutral-800 rounded-3xl p-6 shadow-2xl relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute right-5 top-5 text-neutral-400 hover:text-white transition-colors"
          aria-label="Close shortcuts modal"
        >
          <FaXmark size={18} />
        </button>

        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-2xl bg-red-600/20 border border-red-600/40 text-red-500 flex items-center justify-center">
            <FaKeyboard size={18} />
          </div>
          <div>
            <h3
              className="text-2xl font-bold uppercase tracking-wider text-white leading-none"
              style={{ fontFamily: "var(--font-bebas)" }}
            >
              Desktop Keybindings
            </h3>
            <p className="text-xs text-neutral-400 font-semibold mt-1">
              Boost your movie navigation speed
            </p>
          </div>
        </div>

        <div className="space-y-2 max-h-[60vh] overflow-y-auto custom-scrollbar pr-1">
          {SHORTCUTS.map((sc, i) => (
            <div
              key={i}
              className="flex items-center justify-between p-3 rounded-2xl bg-neutral-900/60 border border-neutral-800/80"
            >
              <span className="text-xs font-semibold text-neutral-300">
                {sc.description}
              </span>
              <div className="flex gap-1.5">
                {sc.keys.map((k) => (
                  <kbd
                    key={k}
                    className="px-2.5 py-1 bg-neutral-800 border border-neutral-700/80 rounded-lg text-[11px] font-extrabold uppercase tracking-wider text-white shadow-sm"
                  >
                    {k}
                  </kbd>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 pt-4 border-t border-neutral-800/80 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-all shadow-md shadow-red-950/50"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}
