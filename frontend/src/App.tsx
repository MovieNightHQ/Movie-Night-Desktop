import { lazy, Suspense, useState } from "react";
import { createBrowserRouter, Navigate, RouterProvider } from "react-router-dom";
import { QueryCache, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { TMDBProvider } from "@movienighthq/tmdb/react";
import Layout from "@/components/layout/Layout";
import { triggerConnectivityCheck } from "@/hooks/useOnlineStatus";
import { tmdbClient } from "@/lib/tmdbClient";

const Home = lazy(() => import("@/pages/Home/home"));
const ExplorePage = lazy(() => import("@/pages/explore/page"));
const CategoryPage = lazy(() => import("@/pages/category/page"));
const SearchPage = lazy(() => import("@/pages/search/page"));
const MoviePage = lazy(() => import("@/pages/movie/page"));
const MovieCastPage = lazy(() => import("@/pages/movie/cast/page"));
const MoviePlayerPage = lazy(() => import("@/pages/movie/player/page"));
const TvPage = lazy(() => import("@/pages/tv/page"));
const TvCastPage = lazy(() => import("@/pages/tv/cast/page"));
const SeasonPage = lazy(() => import("@/pages/tv/season/page"));
const TvPlayerPage = lazy(() => import("@/pages/tv/player/page"));
const ActorPage = lazy(() => import("@/pages/actor/page"));
const NightGuidePage = lazy(() => import("@/pages/nightguide/page"));
const DownloadsPage = lazy(() => import("@/pages/downloads/page"));
const LoginPage = lazy(() => import("@/pages/account/login/page"));
const SignupPage = lazy(() => import("@/pages/account/signup/page"));
const ForgotPasswordPage = lazy(
  () => import("@/pages/account/forgot-password/page"),
);
const DashboardLayout = lazy(() => import("@/pages/dashboard/layout"));
const DashboardPage = lazy(() => import("@/pages/dashboard/page"));
const BookmarkPage = lazy(() => import("@/pages/dashboard/bookmark/page"));
const DashboardPlaylistsPage = lazy(
  () => import("@/pages/dashboard/playlist/page"),
);
const DashboardPlaylistDetailPage = lazy(
  () => import("@/pages/dashboard/playlist/PlaylistDetailClient"),
);
const PlaylistLayout = lazy(() => import("@/pages/playlist/layout"));
const PublicPlaylistsPage = lazy(() => import("@/pages/playlist/page"));
const PlaylistDetailPage = lazy(
  () => import("@/pages/playlist/PlaylistDetailClient"),
);
const PlaylistSharePage = lazy(() => import("@/pages/playlist/share/page"));
const About = lazy(() => import("@/pages/about/about"));
const NotFound = lazy(() => import("@/pages/notFound/not-found"));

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
      { path: "/downloads", element: <DownloadsPage /> },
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
        queryCache: new QueryCache({
          onError: () => {
            triggerConnectivityCheck();
          },
        }),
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
        <Suspense fallback={<div className="min-h-screen bg-black" />}>
          <RouterProvider router={router} />
        </Suspense>
      </TMDBProvider>
    </QueryClientProvider>
  );
}
