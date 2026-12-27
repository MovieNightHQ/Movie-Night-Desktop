import { supabaseClient } from "@/lib/supabase";

function generateSlug(name: string) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

function generateToken(length = 12) {
  const chars =
    "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  return Array.from(
    { length },
    () => chars[Math.floor(Math.random() * chars.length)]
  ).join("");
}

export async function getMyPlaylists() {
  try {
    const { data: { user } } = await supabaseClient.auth.getUser();
    if (!user) return [];

    const { data, error } = await supabaseClient
      .from("playlists")
      .select("id,name,description,share_token,visibility,playlist_items(movie_id)")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Supabase error:", error);
      return [];
    }

    return data || [];
  } catch (error) {
    console.error("Error fetching playlists:", error);
    return [];
  }
}

export async function createPlaylists(
  name: string,
  description: string,
  visibility: "private" | "public" | "unlisted"
) {
  try {
    const { data: { user } } = await supabaseClient.auth.getUser();
    if (!user) return { error: "Unauthorized" };

    const slug = generateSlug(name);
    const share_token = generateToken();

    const { data, error } = await supabaseClient
      .from("playlists")
      .insert({
        user_id: user.id,
        name,
        description,
        visibility,
        slug,
        share_token,
      })
      .select()
      .single();

    if (error) {
      console.error("Supabase error:", error);
      return { error: "Failed to create playlist" };
    }

    return data;
  } catch (error) {
    console.error("Error creating playlist:", error);
    return { error: "Internal Server Error" };
  }
}

export async function getPlaylistById(playlistId: string) {
  try {
    const { data: { user } } = await supabaseClient.auth.getUser();

    const { data: playlist, error } = await supabaseClient
      .from("playlists")
      .select(`
        id,
        user_id,
        name,
        description,
        visibility,
        slug,
        share_token,
        created_at,
        updated_at,
        playlist_items (
          movie_id,
          movies (
            movie_id,
            title,
            overview,
            poster_path,
            backdrop_path,
            type
          )
        )
      `)
      .eq("id", playlistId)
      .single();

    if (error || !playlist) {
      return { error: "Playlist not found" };
    }

    if (playlist.visibility === "private") {
      if (!user || playlist.user_id !== user.id) {
        return { error: "Unauthorized" };
      }
    }

    return playlist;
  } catch (error: any) {
    console.error("GET playlist error:", error);
    return { error: error.message || "Internal server error" };
  }
}

export async function deletePlaylistById(playlistId: string) {
  try {
    const { data: { user } } = await supabaseClient.auth.getUser();
    if (!user) return { error: "Unauthorized" };

    await supabaseClient
      .from("playlist_items")
      .delete()
      .eq("playlist_id", playlistId);

    const { error } = await supabaseClient
      .from("playlists")
      .delete()
      .eq("id", playlistId)
      .eq("user_id", user.id);

    if (error) {
      console.error("Supabase error:", error);
      return { error: "Failed to delete playlist" };
    }

    return { message: "Playlist deleted successfully" };
  } catch (error: any) {
    console.error("Delete playlist error:", error);
    return { error: "Internal server error" };
  }
}

export async function updatePlaylistById(
  playlistId: string,
  name: string,
  description: string,
  visibility: "private" | "public" | "unlisted"
) {
  try {
    const { data: { user } } = await supabaseClient.auth.getUser();
    if (!user) return { error: "Unauthorized" };

    const slug = generateSlug(name);

    const { data, error } = await supabaseClient
      .from("playlists")
      .update({
        name,
        description,
        visibility,
        slug,
      })
      .eq("id", playlistId)
      .eq("user_id", user.id)
      .select()
      .single();

    if (error) {
      return { error: error.message || "Failed to update playlist" };
    }

    return data;
  } catch (error) {
    return { error: "Internal Server Error" };
  }
}

export async function addMovieToWatchlist(
  movieID: number,
  title: string,
  overview: string,
  backdrop: string,
  poster: string,
  type: "movie" | "tv",
  playlistId: string
) {
  try {
    const { data: { user } } = await supabaseClient.auth.getUser();
    if (!user) return { error: "Unauthorized" };

    const { data: playlist } = await supabaseClient
      .from("playlists")
      .select("user_id")
      .eq("id", playlistId)
      .single();

    if (!playlist || playlist.user_id !== user.id) {
      return { error: "Forbidden" };
    }

    const { error: movieError } = await supabaseClient.from("movies").upsert({
      movie_id: movieID,
      title,
      overview,
      poster_path: poster,
      backdrop_path: backdrop,
      type,
    });

    if (movieError) throw movieError;

    const { data, error } = await supabaseClient
      .from("playlist_items")
      .insert({
        playlist_id: playlistId,
        movie_id: movieID,
      })
      .select()
      .single();

    if (error) {
      if (error.code === "23505") {
        return { error: "Movie already in playlist" };
      }
      return { error: "Failed to add movie to playlist" };
    }

    return data;
  } catch (error: any) {
    console.error("Add movie to playlist error:", error);
    return { error: error.message || "Internal server error" };
  }
}

export async function deleteMovieFromPlaylist(
  playlistId: string,
  movieID: number
) {
  try {
    const { data: { user } } = await supabaseClient.auth.getUser();
    if (!user) return { error: "Unauthorized" };

    const { data: playlist } = await supabaseClient
      .from("playlists")
      .select("user_id")
      .eq("id", playlistId)
      .single();

    if (!playlist || playlist.user_id !== user.id) {
      return { error: "Forbidden" };
    }

    const { error } = await supabaseClient
      .from("playlist_items")
      .delete()
      .eq("playlist_id", playlistId)
      .eq("movie_id", movieID);

    if (error) {
      return { error: "Failed to remove movie" };
    }

    return { message: "Movie removed successfully" };
  } catch (error) {
    return { error: "Internal Server Error" };
  }
}

export async function getPublicPlaylists() {
  try {
    const { data, error } = await supabaseClient
      .from("playlists")
      .select(`
        id,
        name,
        description,
        slug,
        created_at,
        playlist_items (
          movie_id,
          movies (
            poster_path,
            backdrop_path
          )
        )
      `)
      .eq("visibility", "public")
      .order("created_at", { ascending: false });

    if (error) return [];
    return data || [];
  } catch (error) {
    console.error("Error get public playlist:", error);
    return [];
  }
}

export async function getPlaylistBySlug(slug: string) {
  try {
    const { data, error } = await supabaseClient
      .from("playlists")
      .select(`
        id,
        name,
        description,
        visibility,
        slug,
        created_at,
        playlist_items (
          movie_id,
          movies (
            movie_id,
            title,
            overview,
            poster_path,
            backdrop_path,
            type
          )
        )
      `)
      .eq("slug", slug)
      .eq("visibility", "public")
      .single();

    if (error || !data) return { error: "Playlist not found" };
    return data;
  } catch (error) {
    console.error("Error get playlist by slug:", error);
    return { error: "Internal server error" };
  }
}

export async function getPlaylistByToken(token: string) {
  try {
    const { data, error } = await supabaseClient
      .from("playlists")
      .select(`
        id,
        name,
        description,
        visibility,
        share_token,
        created_at,
        playlist_items (
          movie_id,
          movies (
            movie_id,
            title,
            overview,
            poster_path,
            backdrop_path,
            type
          )
        )
      `)
      .eq("share_token", token)
      .single();

    if (error || !data) return { error: "Playlist not found" };
    return data;
  } catch (error) {
    console.error("Error get playlist by token:", error);
    return { error: "Internal server error" };
  }
}
