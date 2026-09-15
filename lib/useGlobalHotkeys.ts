"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

type UseGlobalHotkeysProps = {
  onOpenQuickSearch: () => void;
  onOpenShortcuts: () => void;
};

export function useGlobalHotkeys({
  onOpenQuickSearch,
  onOpenShortcuts,
}: UseGlobalHotkeysProps) {
  const router = useRouter();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger shortcuts if user is typing inside an input/textarea
      const target = e.target as HTMLElement;
      if (
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable
      ) {
        return;
      }

      // Ctrl + K or Cmd + K -> Quick Search
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onOpenQuickSearch();
        return;
      }

      // Shift + ? -> Keyboard Shortcuts Guide
      if (e.key === "?" || (e.shiftKey && e.key === "/")) {
        e.preventDefault();
        onOpenShortcuts();
        return;
      }

      // Navigation hotkeys
      if (e.shiftKey) {
        const key = e.key.toUpperCase();
        if (key === "H") {
          e.preventDefault();
          router.push("/");
        } else if (key === "E") {
          e.preventDefault();
          router.push("/explore");
        } else if (key === "P") {
          e.preventDefault();
          router.push("/playlist");
        } else if (key === "A") {
          e.preventDefault();
          router.push("/dashboard");
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onOpenQuickSearch, onOpenShortcuts, router]);
}
