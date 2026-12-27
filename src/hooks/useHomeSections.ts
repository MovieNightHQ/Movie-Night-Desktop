import { useQuery } from "@tanstack/react-query";
import { getSections } from "@/services/sectionsService";
import { MAINSECTIONS, regions } from "@/constant/main";
import type { SectionData } from "@/constant/types";
import { getRegion } from "@/lib/getRegion";

function formatSections(
  list: SectionData[],
  regionCode: string,
  countryName: string,
): SectionData[] {
  return list.map((section) => ({
    ...section,
    title: section.title
      .replace("${countryName}", countryName)
      .replace("{countryName}", countryName),
    endpoint: section.endpoint
      .replace("${region}", regionCode)
      .replace("{region}", regionCode),
  }));
}

export function useHomeSections() {
  return useQuery({
    queryKey: ["home-sections"],
    queryFn: async () => {
      const [regionInfo, remoteSections] = await Promise.all([
        getRegion().catch(() => ({ region: "US", language: "en" })),
        getSections().catch(() => [] as SectionData[]),
      ]);

      const regionCode =
        regionInfo?.region && regions[regionInfo.region]
          ? regionInfo.region
          : "US";
      const countryName = regions[regionCode] || "USA";
      const sourceList =
        remoteSections.length > 0 ? remoteSections : MAINSECTIONS;

      return formatSections(sourceList, regionCode, countryName);
    },
    staleTime: 1000 * 60 * 15,
  });
}
