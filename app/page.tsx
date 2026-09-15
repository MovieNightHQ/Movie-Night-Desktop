"use client";
import { useEffect, useState } from "react";
import Banner from "@/components/layout/Banner";
import Section from "@/components/layout/sections";
import { supabaseClient } from "@/lib/supabase";
import { getRegion } from "@/lib/getRegion";
import { SectionData } from "@/constant/types";
import { MAINSECTIONS, regions } from "@/constant/main";
import Loading from "./loading";

export default function Home() {
  const [sections, setSections] = useState<SectionData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadHome() {
      setLoading(true);
      try {
        const region = await getRegion();
        const regionCode =
          region && regions[region.region] ? region.region : "US";
        const countryName = regions[regionCode];

        const { data, error } = await supabaseClient
          .from("sections_content")
          .select("*")
          .eq("is_active", true)
          .order("id", { ascending: true });

        if (error) {
          console.error("Error fetching sections:", error);
        }

        const sectionsList: SectionData[] =
          data && data.length > 0 ? (data as SectionData[]) : MAINSECTIONS;

        const formatted = sectionsList.map((section: SectionData) => ({
          ...section,
          title: section.title
            .replace("${countryName}", countryName || "USA")
            .replace("{countryName}", countryName || "USA"),
          endpoint: section.endpoint
            .replace("${region}", regionCode)
            .replace("{region}", regionCode),
        }));

        setSections(formatted);
      } catch (err) {
        console.error("Home initialization error:", err);
        setSections(MAINSECTIONS);
      } finally {
        setLoading(false);
      }
    }

    loadHome();
  }, []);

  if (loading) {
    return <Loading />;
  }

  return (
    <div className="overflow-x-hidden bg-black">
      <Banner />
      <div className="pt-4">
        {sections.map((section: SectionData) => (
          <Section
            key={`${section.endpoint}-${section.title}`}
            endpoint={section.endpoint}
            title={section.title}
            slug={section.slug}
          />
        ))}
      </div>
    </div>
  );
}
