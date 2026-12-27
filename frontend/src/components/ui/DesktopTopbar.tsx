import { LuMinus, LuX } from "react-icons/lu";

export default function DesktopTopbar() {
  const handleMinimize = () => {
    if (window.pywebview?.api?.minimize) {
      void window.pywebview.api.minimize();
      return;
    }
    window.desktop?.minimize?.();
  };

  const handleClose = () => {
    if (window.pywebview?.api?.close_window) {
      void window.pywebview.api.close_window();
      return;
    }
    if (window.desktop?.close) {
      window.desktop.close();
      return;
    }
    window.close();
  };

  return (
    <div className="fixed top-3 right-4 z-[9990] flex items-center gap-1 rounded-full border border-white/15 bg-black/65 p-1 backdrop-blur-xl shadow-[0_8px_28px_rgba(0,0,0,0.75)] select-none">
      <button
        type="button"
        onClick={handleMinimize}
        title="Minimize"
        aria-label="Minimize window"
        className="flex h-7 w-7 items-center justify-center rounded-full text-neutral-300 hover:bg-white/12 hover:text-white transition-all cursor-pointer"
      >
        <LuMinus size={14} />
      </button>

      <span className="h-3.5 w-px bg-white/12" />

      <button
        type="button"
        onClick={handleClose}
        title="Exit"
        aria-label="Exit application"
        className="flex h-7 w-7 items-center justify-center rounded-full text-neutral-300 hover:text-white transition-all cursor-pointer"
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor = "var(--accent-color)";
          e.currentTarget.style.boxShadow = "0 0 12px var(--accent-glow)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = "transparent";
          e.currentTarget.style.boxShadow = "none";
        }}
      >
        <LuX size={14} />
      </button>
    </div>
  );
}
