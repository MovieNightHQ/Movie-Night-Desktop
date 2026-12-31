import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

type UseGlobalHotkeysProps = {
  onOpenQuickSearch: () => void;
  onOpenShortcuts: () => void;
};

const HOTKEY_ROUTES: Record<string, string> = {
  H: "/",
  E: "/explore",
  P: "/playlist",
  N: "/nightguide",
  A: "/dashboard",
  I: "/about",
};

export function useGlobalHotkeys({
  onOpenQuickSearch,
  onOpenShortcuts,
}: UseGlobalHotkeysProps) {
  const navigate = useNavigate();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onOpenQuickSearch();
        return;
      }

      if (e.key === "?" || (e.shiftKey && e.key === "/")) {
        e.preventDefault();
        onOpenShortcuts();
        return;
      }

      if (e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const route = HOTKEY_ROUTES[e.key.toUpperCase()];
        if (route) {
          e.preventDefault();
          navigate(route);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onOpenQuickSearch, onOpenShortcuts, navigate]);
}
