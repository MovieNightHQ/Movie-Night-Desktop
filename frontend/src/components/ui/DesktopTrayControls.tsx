import { useState } from "react";
import {
  usePreferencesStore,
  type AccentTheme,
} from "@/store/usePreferencesStore";
import { FaPalette, FaKeyboard, FaCircle } from "react-icons/fa6";
import { showToast } from "@/lib/toast";

type DesktopTrayControlsProps = {
  onOpenShortcuts: () => void;
  collapsed?: boolean;
};

const THEMES: { id: AccentTheme; name: string; color: string }[] = [
  { id: "red", name: "Cinema Red", color: "#dc2626" },
  { id: "blue", name: "Cyberpunk Blue", color: "#0284c7" },
  { id: "emerald", name: "Emerald Neon", color: "#059669" },
  { id: "amber", name: "Gold Cinema", color: "#d97706" },
  { id: "purple", name: "Vaporwave Purple", color: "#9333ea" },
];

export default function DesktopTrayControls({
  onOpenShortcuts,
  collapsed = false,
}: DesktopTrayControlsProps) {
  const [showPicker, setShowPicker] = useState(false);
  const currentTheme = usePreferencesStore((state) => state.accentTheme);
  const setAccentTheme = usePreferencesStore((state) => state.setAccentTheme);

  const handleSelectTheme = (theme: AccentTheme, name: string) => {
    setAccentTheme(theme);
    setShowPicker(false);
    showToast.info(`Accent theme updated to ${name}`);
  };

  return (
    <div className="relative select-none">
      {/* Theme Selection Popup */}
      {showPicker && (
        <div
          className={`absolute bottom-full mb-3 z-50 bg-neutral-950 border border-neutral-800 rounded-2xl p-3 shadow-2xl space-y-2 animate-in fade-in zoom-in-95 duration-150 ${
            collapsed ? "left-0 min-w-44" : "left-0 w-full"
          }`}
        >
          <div className="text-[10px] font-extrabold uppercase tracking-widest text-neutral-500 mb-1 px-1">
            Accent Themes
          </div>
          <div className="grid grid-cols-1 gap-1">
            {THEMES.map((t) => (
              <button
                key={t.id}
                onClick={() => handleSelectTheme(t.id, t.name)}
                className={`flex items-center justify-between px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  currentTheme === t.id
                    ? "bg-neutral-800 text-white shadow-sm"
                    : "text-neutral-400 hover:text-white hover:bg-neutral-900"
                }`}
              >
                <div className="flex items-center gap-2">
                  <span
                    className="w-3 h-3 rounded-full border border-white/20 shrink-0"
                    style={{ backgroundColor: t.color }}
                  />
                  <span>{t.name}</span>
                </div>
                {currentTheme === t.id && (
                  <span className="text-[10px] font-bold text-neutral-400">
                    ✓
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Control Buttons Row */}
      <div
        className={`flex items-center ${
          collapsed ? "flex-col gap-2" : "justify-between gap-2 px-1"
        }`}
      >
        <div
          className={`flex items-center ${
            collapsed ? "flex-col gap-2" : "gap-1.5"
          }`}
        >
          {/* Theme Switcher Button */}
          <button
            type="button"
            onClick={() => setShowPicker(!showPicker)}
            title="UI Accent Theme"
            className="flex h-8 w-8 items-center justify-center rounded-xl bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white hover:border-neutral-700 transition-all shadow-sm"
          >
            <FaPalette size={13} />
          </button>

          {/* Shortcuts Button */}
          <button
            type="button"
            onClick={onOpenShortcuts}
            title="Keyboard Shortcuts (?)"
            className="flex h-8 w-8 items-center justify-center rounded-xl bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white hover:border-neutral-700 transition-all shadow-sm"
          >
            <FaKeyboard size={13} />
          </button>
        </div>

        {!collapsed && (
          <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-widest text-neutral-500 bg-neutral-900/60 border border-neutral-800/80 px-2 py-1 rounded-xl">
            <FaCircle className="text-emerald-500 animate-pulse" size={7} />
            <span>Desktop</span>
          </div>
        )}
      </div>
    </div>
  );
}
