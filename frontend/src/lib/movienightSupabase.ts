import { createMovieNightSupabase } from "@movienighthq/supabase";

const supabaseUrl =
  import.meta.env.VITE_SUPABASE_URL ||
  import.meta.env.NEXT_PUBLIC_SUPABASE_URL ||
  "";
const supabaseKey =
  import.meta.env.VITE_SUPABASE_KEY ||
  import.meta.env.NEXT_PUBLIC_SUPABASE_KEY ||
  "";

export const movieNightSupabase = createMovieNightSupabase({
  url: supabaseUrl,
  key: supabaseKey,
});
