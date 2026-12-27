import { supabaseClient } from "@/lib/supabase";

export interface MaintenanceStatus {
  isMaintenance: boolean;
  message: string;
}

export default async function AppConfig(): Promise<MaintenanceStatus> {
  try {
    const { data, error } = await supabaseClient
      .from("app_config")
      .select("force_stop,force_message,platform")
      .maybeSingle();

    if (error) {
      console.error("Error checking app config in Supabase:", error);
      return { isMaintenance: false, message: "" };
    }

    if (
      data?.force_stop &&
      (data?.platform === "desktop" || data?.platform === "all")
    ) {
      return {
        isMaintenance: true,
        message:
          data.force_message ||
          "Movie Night Desktop is currently under maintenance. We are updating our servers for a better experience. Please check back soon!",
      };
    }

    return { isMaintenance: false, message: "" };
  } catch (error) {
    console.error("Error checking maintenance status in layout:", error);
    return { isMaintenance: false, message: "" };
  }
}
