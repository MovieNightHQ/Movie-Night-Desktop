import { useEffect, useState } from "react";
import {
  LuGripHorizontal,
  LuMaximize2,
  LuMinimize2,
  LuMinus,
  LuMonitor,
  LuX,
} from "react-icons/lu";
import { showToast } from "@/lib/toast";

export default function DesktopTopbar() {
  const [isFullscreen, setIsFullscreen] = useState(true);
  const [screenCount, setScreenCount] = useState(1);

  useEffect(() => {
    const syncState = async () => {
      try {
        const state = await window.pywebview?.api?.get_window_state?.();
        if (state) {
          setIsFullscreen(Boolean(state.fullscreen));
          setScreenCount(state.screens || 1);
        }
      } catch {
        // ignore if running outside desktop shell
      }
    };
    void syncState();
  }, []);

  const handleMinimize = () => {
    if (window.pywebview?.api?.minimize) {
      void window.pywebview.api.minimize();
      return;
    }
    window.desktop?.minimize?.();
  };

  const handleToggleFullscreen = async () => {
    if (window.pywebview?.api?.toggle_fullscreen) {
      const res = await window.pywebview.api.toggle_fullscreen();
      if (res && typeof res.fullscreen === "boolean") {
        setIsFullscreen(res.fullscreen);
      } else {
        setIsFullscreen((prev) => !prev);
      }
      return;
    }
    window.desktop?.maximize?.();
  };

  const handleMoveScreen = async () => {
    if (!window.pywebview?.api?.move_to_next_screen) return;
    const res = await window.pywebview.api.move_to_next_screen();
    if (res) {
      setScreenCount(res.totalScreens || 1);
      if (res.moved) {
        showToast.info(
          `Moved to Display ${res.screenIndex + 1} of ${res.totalScreens}`,
          { toastId: "monitor-switch" },
        );
      } else {
        showToast.info("Only one display detected", {
          toastId: "monitor-switch",
        });
      }
    }
  };

  const handleDragStart = () => {
    if (!isFullscreen) {
      void window.pywebview?.api?.start_drag?.();
    }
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
    <>
      {!isFullscreen && (
        <div
          onMouseDown={handleDragStart}
          onDoubleClick={handleToggleFullscreen}
          title="Drag to move window"
          className="fixed top-0 left-0 right-48 h-3.5 z-[9989] cursor-grab active:cursor-grabbing"
        />
      )}
      <div className="fixed top-3 right-4 z-[9990] flex items-center gap-1 rounded-full border border-white/15 bg-black/65 p-1 backdrop-blur-xl shadow-[0_8px_28px_rgba(0,0,0,0.75)] select-none">
      {!isFullscreen && (
        <>
          <button
            type="button"
            onMouseDown={handleDragStart}
            title="Drag window"
            aria-label="Drag window"
            className="flex h-7 w-7 items-center justify-center rounded-full text-neutral-400 hover:bg-white/12 hover:text-white transition-all cursor-grab active:cursor-grabbing"
          >
            <LuGripHorizontal size={14} />
          </button>
          <span className="h-3.5 w-px bg-white/12" />
        </>
      )}

      {screenCount > 1 && (
        <>
          <button
            type="button"
            onClick={handleMoveScreen}
            title="Move to next display"
            aria-label="Move window to next display"
            className="flex h-7 w-7 items-center justify-center rounded-full text-neutral-300 hover:bg-white/12 hover:text-white transition-all cursor-pointer"
          >
            <LuMonitor size={13} />
          </button>
          <span className="h-3.5 w-px bg-white/12" />
        </>
      )}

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
        onClick={handleToggleFullscreen}
        title={isFullscreen ? "Restore Window" : "Fullscreen"}
        aria-label={isFullscreen ? "Restore window size" : "Enter fullscreen"}
        className="flex h-7 w-7 items-center justify-center rounded-full text-neutral-300 hover:bg-white/12 hover:text-white transition-all cursor-pointer"
      >
        {isFullscreen ? <LuMinimize2 size={13} /> : <LuMaximize2 size={13} />}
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
    </>
  );
}
