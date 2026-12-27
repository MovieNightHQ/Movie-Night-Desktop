import { supabaseClient } from "@/lib/supabase";
import type { BookmarkData } from "@/constant/types";

export async function fetchStatusCount(): Promise<Record<string, number>> {
  try {
    const { data: { user } } = await supabaseClient.auth.getUser();
    if (!user) return {};

    const { data, error } = await supabaseClient
      .from("bookmark")
      .select("status")
      .eq("user_id", user.id);

    if (error) {
      console.error("Error fetching status count:", error);
      return {};
    }

    const counts: Record<string, number> = {};
    data?.forEach((item: any) => {
      counts[item.status] = (counts[item.status] || 0) + 1;
    });

    return counts;
  } catch (error) {
    console.error("Error fetching status count:", error);
    return {};
  }
}

export async function fetchNewBookmarks(): Promise<BookmarkData[]> {
  try {
    const { data: { user } } = await supabaseClient.auth.getUser();
    if (!user) return [];

    const { data, error } = await supabaseClient
      .from("bookmark")
      .select(`
        status,
        created_at,
        movies (
          movie_id,
          title,
          overview,
          poster_path,
          backdrop_path,
          type
        )
      `)
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(5);

    if (error) {
      console.error("Error fetching new bookmarks:", error);
      return [];
    }

    return (data as unknown as BookmarkData[]) || [];
  } catch (error) {
    console.error("Error fetching new bookmarks:", error);
    return [];
  }
}

export async function fetchUserBookmarks(): Promise<BookmarkData[]> {
  try {
    const { data: { user } } = await supabaseClient.auth.getUser();
    if (!user) return [];

    const { data, error } = await supabaseClient
      .from("bookmark")
      .select(`
        status,
        created_at,
        movies (
          movie_id,
          title,
          overview,
          poster_path,
          backdrop_path,
          type
        )
      `)
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching user bookmarks:", error);
      return [];
    }

    return (data as unknown as BookmarkData[]) || [];
  } catch (error) {
    console.error("Error fetching user bookmarks:", error);
    return [];
  }
}

export async function fetchIsBookMarked(movieID: number) {
  try {
    const { data: { user } } = await supabaseClient.auth.getUser();
    if (!user) return [];

    const { data, error } = await supabaseClient
      .from("bookmark")
      .select("movie_id, status")
      .eq("user_id", user.id)
      .eq("movie_id", movieID);

    if (error) {
      console.error("Error fetching bookmark status:", error);
      return [];
    }

    return data || [];
  } catch (error) {
    console.error("Error fetching is bookmarked:", error);
    return [];
  }
}

export async function removeBookMark(movieID: number) {
  try {
    const { data: { user } } = await supabaseClient.auth.getUser();
    if (!user) return { success: false };

    const { error } = await supabaseClient
      .from("bookmark")
      .delete()
      .eq("user_id", user.id)
      .eq("movie_id", movieID);

    if (error) {
      console.error("❌ Error removing bookmark:", error);
      return { success: false };
    }

    return { success: true };
  } catch (error) {
    console.error("Error removing bookmark:", error);
    return { success: false };
  }
}

export async function addBookMark(
  movieID: number,
  title: string,
  overview: string,
  backdrop: string,
  poster: string,
  type: "movie" | "tv",
  status: string
) {
  try {
    const { data: { user } } = await supabaseClient.auth.getUser();
    if (!user) return { success: false };

    const { error: movieError } = await supabaseClient.from("movies").upsert({
      movie_id: movieID,
      title,
      overview,
      poster_path: poster,
      backdrop_path: backdrop,
      type,
    });

    if (movieError) throw movieError;

    const { error: bookmarkError } = await supabaseClient.from("bookmark").upsert(
      {
        user_id: user.id,
        movie_id: movieID,
        status,
      },
      { onConflict: "user_id,movie_id" }
    );

    if (bookmarkError) throw bookmarkError;

    return { success: true };
  } catch (error) {
    console.error("❌ Add bookmark error:", error);
    return { success: false };
  }
}

export async function UpdateBookMark(movieID: number, status: string) {
  try {
    const { data: { user } } = await supabaseClient.auth.getUser();
    if (!user) return { success: false };

    const { data, error } = await supabaseClient
      .from("bookmark")
      .update({ status })
      .eq("movie_id", movieID)
      .eq("user_id", user.id);

    if (error) {
      console.error("❌ Supabase error:", error);
      return { success: false };
    }

    return { success: true, data };
  } catch (error) {
    console.error("Error update bookmark:", error);
    return { success: false };
  }
}
