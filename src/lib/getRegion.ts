import { ipProviders } from "@/constant/main";
import type { IPResponse, Provider } from "@/constant/types";

const REGION_STORAGE_KEY = "Region";

export async function getRegion(): Promise<{ region: string; language: string }> {
  const storedRegion = localStorage.getItem(REGION_STORAGE_KEY);
  if (storedRegion) {
    return { region: storedRegion, language: "en" };
  }

  const providers: Provider[] = [
    {
      url: ipProviders.ipwho,
      parse: (d) => (d as IPResponse).country_code ?? null,
    },
    {
      url: ipProviders.ipapi,
      parse: (d) => (d as IPResponse).country_code ?? null,
    },
    {
      url: ipProviders.extremeIp,
      parse: (d) => (d as IPResponse).countryCode ?? null,
    },
    {
      url: ipProviders.cloudflare,
      parse: (d) => {
        const lines = (d as string).split("\n");
        const loc = lines.find((line) => line.startsWith("loc="));
        return loc ? loc.split("=")[1] : null;
      },
      isText: true,
    },
  ];

  for (const provider of providers) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);

      const response = await fetch(provider.url, { signal: controller.signal });
      clearTimeout(timeoutId);

      if (!response.ok) continue;

      const data = provider.isText
        ? await response.text()
        : await response.json();
      const code = provider.parse(data);

      if (code && typeof code === "string") {
        const finalRegion = code.toUpperCase();
        localStorage.setItem(REGION_STORAGE_KEY, finalRegion);
        return { region: finalRegion, language: "en" };
      }
    } catch (err) {
      console.warn(`Region fetcher ${provider.url} failed:`, err);
    }
  }

  return { region: "US", language: "en" };
}
