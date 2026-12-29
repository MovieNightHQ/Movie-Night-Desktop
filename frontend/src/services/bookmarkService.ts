import type { BookmarkData } from "@/constant/types";
import { movieNightSupabase } from "@/lib/movienightSupabase";

export const fetchStatusCount = () =>
  movieNightSupabase.bookmarks.fetchStatusCount();

export const fetchNewBookmarks = () =>
  movieNightSupabase.bookmarks.fetchNewBookmarks() as Promise<BookmarkData[]>;

export const fetchUserBookmarks = () =>
  movieNightSupabase.bookmarks.fetchUserBookmarks() as Promise<BookmarkData[]>;

export const fetchIsBookMarked = (movieID: number) =>
  movieNightSupabase.bookmarks.fetchIsBookMarked(movieID);

export const removeBookMark = (movieID: number) =>
  movieNightSupabase.bookmarks.removeBookMark(movieID);

export const addBookMark = (
  movieID: number,
  title: string,
  overview: string,
  backdrop: string,
  poster: string,
  type: "movie" | "tv",
  status: string,
) =>
  movieNightSupabase.bookmarks.addBookMark(
    movieID,
    title,
    overview,
    backdrop,
    poster,
    type,
    status,
  );

export const UpdateBookMark = (movieID: number, status: string) =>
  movieNightSupabase.bookmarks.UpdateBookMark(movieID, status);
