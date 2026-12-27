import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { CgPlayList } from "react-icons/cg";
import { FaHeart, FaSignOutAlt, FaUser } from "react-icons/fa";
import AppImage from "@/components/ui/AppImage";
import { generateUserAvatar } from "@/lib/generateMovieAvatar";
import { routes } from "@/lib/routes";
import { logoutUser } from "@/services/authService";
import { useUserStore } from "@/store/useUserStore";

const tabs = [
  { id: "overview", href: "/dashboard", label: "Overview", icon: FaUser },
  {
    id: "bookmark",
    href: "/dashboard/bookmark",
    label: "Bookmarks",
    icon: FaHeart,
  },
  {
    id: "playlist",
    href: "/dashboard/playlist",
    label: "Playlists",
    icon: CgPlayList,
  },
] as const;

export default function DashboardLayout() {
  const userStore = useUserStore((state) => state.user);
  const clearUser = useUserStore((state) => state.clearUser);
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const activeTab =
    pathname === "/dashboard/bookmark"
      ? "bookmark"
      : pathname.startsWith("/dashboard/playlist")
        ? "playlist"
        : "overview";

  const handleLogout = async () => {
    try {
      await logoutUser();
    } catch (err) {
      console.error("Logout error:", err);
    }
    clearUser();
    navigate(routes.login());
  };

  return (
    <div className="relative w-full min-h-full bg-black text-white p-4 sm:p-6 lg:p-8 selection:bg-red-600/30">
      <div className="pointer-events-none absolute top-0 left-1/3 h-64 w-64 rounded-full bg-red-900/10 blur-[120px]" />

      <header className="relative z-10 mb-6 border-b border-white/5 pb-5">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex items-center gap-4 min-w-0">
            <div className="h-10 w-1.5 shrink-0 rounded-full bg-red-600 shadow-[0_0_15px_var(--accent-glow)]" />
            <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-red-600/40 bg-neutral-900 shadow-[0_0_15px_var(--accent-glow)]">
              <AppImage
                src={generateUserAvatar(userStore?.name || "User")}
                alt={userStore?.name || "Account"}
                width={96}
                height={96}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="min-w-0">
              <h1
                className="truncate text-3xl sm:text-4xl font-black uppercase tracking-wider leading-none text-white"
                style={{ fontFamily: "var(--font-bebas)" }}
              >
                {userStore?.name || "Account"}
              </h1>
              <p className="mt-1 truncate text-[11px] font-bold uppercase tracking-[0.18em] text-neutral-400">
                Desktop Library • {userStore?.email || "Signed in"}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <nav className="flex items-center gap-1 rounded-xl bg-black/40 p-1 ring-1 ring-neutral-800">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <Link
                    key={tab.id}
                    to={tab.href}
                    className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-all ${
                      isActive
                        ? "bg-red-600 text-white shadow-lg shadow-red-950/50"
                        : "text-neutral-400 hover:bg-neutral-900/80 hover:text-white"
                    }`}
                  >
                    <Icon size={13} />
                    <span>{tab.label}</span>
                  </Link>
                );
              })}
            </nav>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-xl border border-neutral-800 bg-neutral-900/70 px-3.5 py-2 text-xs font-semibold text-neutral-300 transition-colors hover:border-red-600/50 hover:bg-red-600/15 hover:text-white cursor-pointer"
            >
              <FaSignOutAlt size={13} />
              <span>Sign out</span>
            </button>
          </div>
        </div>
      </header>

      <div className="relative z-10">
        <Outlet />
      </div>
    </div>
  );
}
