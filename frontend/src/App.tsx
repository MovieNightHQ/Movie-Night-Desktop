import { useState } from "react";
import { createBrowserRouter, Navigate, RouterProvider } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { TMDBProvider } from "@movienighthq/tmdb/react";
import Layout from "@/components/layout/Layout";
import { tmdbClient } from "@/lib/tmdbClient";
import About from "@/pages/about/about";
import LoginPage from "@/pages/account/login/page";
import SignupPage from "@/pages/account/signup/page";
import ForgotPasswordPage from "@/pages/account/forgot-password/page";
import ActorPage from "@/pages/actor/page";
import CategoryPage from "@/pages/category/page";
import BookmarkPage from "@/pages/dashboard/bookmark/page";
import DashboardLayout from "@/pages/dashboard/layout";
import DashboardPage from "@/pages/dashboard/page";
import DashboardPlaylistsPage from "@/pages/dashboard/playlist/page";
import DashboardPlaylistDetailPage from "@/pages/dashboard/playlist/PlaylistDetailClient";
import ExplorePage from "@/pages/explore/page";
import Home from "@/pages/Home/home";
import MovieCastPage from "@/pages/movie/cast/page";
import MoviePage from "@/pages/movie/page";
import MoviePlayerPage from "@/pages/movie/player/page";
import NightGuidePage from "@/pages/nightguide/page";
import NotFound from "@/pages/notFound/not-found";
import PlaylistLayout from "@/pages/playlist/layout";
import PublicPlaylistsPage from "@/pages/playlist/page";
import PlaylistDetailPage from "@/pages/playlist/PlaylistDetailClient";
import PlaylistSharePage from "@/pages/playlist/share/page";
import SearchPage from "@/pages/search/page";
import TvCastPage from "@/pages/tv/cast/page";
import TvPage from "@/pages/tv/page";
import TvPlayerPage from "@/pages/tv/player/page";
import SeasonPage from "@/pages/tv/season/page";

const router = createBrowserRouter([
  {
    path: "",
    element: <Layout />,
    children: [
      { path: "/", element: <Home /> },
      { path: "/home", element: <Navigate to="/" replace /> },
      { path: "/explore", element: <ExplorePage /> },
      { path: "/category/:cat", element: <CategoryPage /> },
      { path: "/search", element: <SearchPage /> },
      { path: "/movie/:id", element: <MoviePage /> },
      { path: "/movie/:id/cast", element: <MovieCastPage /> },
      { path: "/movie/:id/player", element: <MoviePlayerPage /> },
      { path: "/tv/:id", element: <TvPage /> },
      { path: "/tv/:id/cast", element: <TvCastPage /> },
      { path: "/tv/:id/season/:season", element: <SeasonPage /> },
      { path: "/tv/:id/player", element: <TvPlayerPage /> },
      { path: "/tv/:id/player/:season/:ep", element: <TvPlayerPage /> },
      { path: "/actor/:id", element: <ActorPage /> },
      { path: "/nightguide", element: <NightGuidePage /> },
      { path: "/account/login", element: <LoginPage /> },
      { path: "/account/signup", element: <SignupPage /> },
      { path: "/account/forgot-password", element: <ForgotPasswordPage /> },
      {
        path: "/dashboard",
        element: <DashboardLayout />,
        children: [
          { index: true, element: <DashboardPage /> },
          { path: "bookmark", element: <BookmarkPage /> },
          { path: "playlist", element: <DashboardPlaylistsPage /> },
          { path: "playlist/:id", element: <DashboardPlaylistDetailPage /> },
        ],
      },
      {
        path: "/playlist",
        element: <PlaylistLayout />,
        children: [
          { index: true, element: <PublicPlaylistsPage /> },
          { path: ":id", element: <PlaylistDetailPage /> },
          { path: "share/:token", element: <PlaylistSharePage /> },
        ],
      },
      { path: "/about", element: <About /> },
      { path: "*", element: <NotFound /> },
    ],
  },
]);

export default function App() {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            retry: 1,
            refetchOnWindowFocus: false,
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      <TMDBProvider client={tmdbClient}>
        <RouterProvider router={router} />
      </TMDBProvider>
    </QueryClientProvider>
  );
}
