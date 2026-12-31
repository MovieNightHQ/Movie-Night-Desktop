import { useState } from "react";
import { FaCircle, FaImage, FaKeyboard, FaPalette } from "react-icons/fa6";
import { showToast } from "@/lib/toast";
import {
  usePreferencesStore,
  type AccentTheme,
  type ImageQuality,
} from "@/store/usePreferencesStore";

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

const IMAGE_QUALITIES: { id: ImageQuality; name: string; hint: string }[] = [
  { id: "high", name: "High (HD)", hint: "Best clarity" },
  { id: "medium", name: "Balanced", hint: "Faster load" },
  { id: "low", name: "Data Saver", hint: "Lightest" },
];

export default function DesktopTrayControls({
  onOpenShortcuts,
  collapsed = false,
}: DesktopTrayControlsProps) {
  const [openMenu, setOpenMenu] = useState<"theme" | "quality" | null>(null);
  const currentTheme = usePreferencesStore((state) => state.accentTheme);
  const setAccentTheme = usePreferencesStore((state) => state.setAccentTheme);
  const imageQuality = usePreferencesStore((state) => state.imageQuality);
  const setImageQuality = usePreferencesStore((state) => state.setImageQuality);

  const handleSelectTheme = (theme: AccentTheme, name: string) => {
    setAccentTheme(theme);
    setOpenMenu(null);
    showToast.info(`Accent theme updated to ${name}`);
  };

  const handleSelectQuality = (quality: ImageQuality, name: string) => {
    setImageQuality(quality);
    setOpenMenu(null);
    showToast.info(`Image quality set to ${name}`);
  };

  return (
    <div className="relative select-none">
      {/* Theme Selection Popup */}
      {openMenu === "theme" && (
        <div
          className={`absolute bottom-full mb-3 z-50 rounded-2xl border border-white/15 bg-neutral-950/95 p-3 shadow-2xl backdrop-blur-xl space-y-2 animate-in fade-in zoom-in-95 duration-150 ${
            collapsed ? "left-0 min-w-44" : "left-0 w-full"
          }`}
        >
          <div className="px-1 text-[10px] font-bold uppercase tracking-widest text-neutral-400">
            Accent Themes
          </div>
          <div className="grid grid-cols-1 gap-1">
            {THEMES.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => handleSelectTheme(t.id, t.name)}
                className={`flex items-center justify-between px-2.5 py-1.5 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                  currentTheme === t.id
                    ? "bg-white/10 text-white"
                    : "text-neutral-400 hover:text-white hover:bg-white/[0.05]"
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
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: "var(--accent-color)" }}
                  />
                )}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Image Quality Popup */}
      {openMenu === "quality" && (
        <div
          className={`absolute bottom-full mb-3 z-50 rounded-2xl border border-white/15 bg-neutral-950/95 p-3 shadow-2xl backdrop-blur-xl space-y-2 animate-in fade-in zoom-in-95 duration-150 ${
            collapsed ? "left-0 min-w-48" : "left-0 w-full"
          }`}
        >
          <div className="px-1 text-[10px] font-bold uppercase tracking-widest text-neutral-400">
            Image Quality
          </div>
          <div className="grid grid-cols-1 gap-1">
            {IMAGE_QUALITIES.map((q) => (
              <button
                key={q.id}
                type="button"
                onClick={() => handleSelectQuality(q.id, q.name)}
                className={`flex items-center justify-between px-2.5 py-1.5 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                  imageQuality === q.id
                    ? "bg-white/10 text-white"
                    : "text-neutral-400 hover:text-white hover:bg-white/[0.05]"
                }`}
              >
                <span>{q.name}</span>
                <span className="text-[10px] text-neutral-400">{q.hint}</span>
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
            onClick={() =>
              setOpenMenu((prev) => (prev === "theme" ? null : "theme"))
            }
            title="UI Accent Theme"
            className="flex h-8 w-8 items-center justify-center rounded-xl bg-neutral-900 border border-white/10 text-neutral-400 hover:text-white hover:border-white/25 transition-all shadow-sm cursor-pointer"
          >
            <FaPalette size={13} />
          </button>

          {/* Image Quality Button */}
          <button
            type="button"
            onClick={() =>
              setOpenMenu((prev) => (prev === "quality" ? null : "quality"))
            }
            title={`Image Quality (${imageQuality})`}
            className="flex h-8 w-8 items-center justify-center rounded-xl bg-neutral-900 border border-white/10 text-neutral-400 hover:text-white hover:border-white/25 transition-all shadow-sm cursor-pointer"
          >
            <FaImage size={13} />
          </button>

          {/* Shortcuts Button */}
          <button
            type="button"
            onClick={() => {
              setOpenMenu(null);
              onOpenShortcuts();
            }}
            title="Keyboard Shortcuts (?)"
            className="flex h-8 w-8 items-center justify-center rounded-xl bg-neutral-900 border border-white/10 text-neutral-400 hover:text-white hover:border-white/25 transition-all shadow-sm cursor-pointer"
          >
            <FaKeyboard size={13} />
          </button>
        </div>

        {!collapsed && (
          <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-neutral-400 bg-neutral-900/70 border border-white/10 px-2 py-1 rounded-xl">
            <FaCircle
              className="animate-pulse"
              size={6}
              style={{ color: "var(--accent-color)" }}
            />
            <span>Desktop</span>
          </div>
        )}
      </div>
    </div>
  );
}
