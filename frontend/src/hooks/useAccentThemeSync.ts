import { useEffect } from "react";
import { usePreferencesStore } from "@/store/usePreferencesStore";

export function useAccentThemeSync() {
  const accentTheme = usePreferencesStore((state) => state.accentTheme);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", accentTheme);
    document.body.setAttribute("data-theme", accentTheme);
  }, [accentTheme]);
}
