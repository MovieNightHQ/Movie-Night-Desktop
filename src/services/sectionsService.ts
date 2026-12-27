import type { SectionData } from "@/constant/types";
import { supabaseClient } from "@/lib/supabase";

export const getSections = async () => {
  try {
    const { data, error } = await supabaseClient
      .from("sections_content")
      .select("*")
      .eq("is_active", true)
      .order("id", { ascending: true });

    if (error) {
      console.error("Error fetching sections:", error);
      return [];
    } else {
      return data as SectionData[];
    }
  } catch (err) {
    console.error("Error fetching sections:", err);
    return [];
  }
};


