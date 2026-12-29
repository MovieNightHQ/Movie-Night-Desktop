import type { SectionData } from "@/types";
import { movieNightSupabase } from "@/lib/movienightSupabase";

export const getSections = () =>
  movieNightSupabase.sections.getSections() as unknown as Promise<
    SectionData[]
  >;
