import { useState } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { CgPlayList } from "react-icons/cg";
import { FaCamera, FaHeart, FaSignOutAlt, FaUser } from "react-icons/fa";
import AvatarPickerModal from "@/components/modals/AvatarPickerModal";
import UserAvatar from "@/components/ui/UserAvatar";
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
  const [avatarModalOpen, setAvatarModalOpen] = useState(false);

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
    <div className="relative w-full min-h-full bg-black text-white px-8 md:px-12 pt-11 pb-8">
      <div
        className="pointer-events-none fixed top-0 left-1/3 h-72 w-72 rounded-full blur-[150px] opacity-15"
        style={{ backgroundColor: "var(--accent-color)" }}
      />

      <header className="relative z-10 mb-6 border-b border-white/10 pb-5">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex items-center gap-4 min-w-0">
            <span
              className="h-10 w-1 shrink-0 rounded-full shadow-[0_0_12px_var(--accent-glow)]"
              style={{ backgroundColor: "var(--accent-color)" }}
            />
            <button
              type="button"
              onClick={() => setAvatarModalOpen(true)}
              title="Preview & change profile avatar"
              aria-label="Preview and change profile avatar"
              className="group relative h-12 w-12 sm:h-14 sm:w-14 shrink-0 overflow-hidden rounded-full shadow-[0_0_16px_var(--accent-glow)] cursor-pointer transition-transform hover:scale-[1.04]"
            >
              <UserAvatar
                src={userStore?.avatar}
                name={userStore?.name || "User"}
                sizeClass="h-full w-full"
                textClass="text-lg sm:text-xl"
                roundedClass="rounded-full"
              />
              <span className="absolute inset-0 flex items-center justify-center rounded-full bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity text-white">
                <FaCamera size={14} />
              </span>
            </button>
            <div className="min-w-0">
              <h1 className="truncate text-2xl sm:text-3xl font-bold uppercase tracking-wider leading-none text-white">
                {userStore?.name || "Account"}
              </h1>
              <p
                className="mt-1.5 truncate text-xs text-neutral-400"
                style={{ fontFamily: "var(--font-roboto), sans-serif" }}
              >
                Desktop Library • {userStore?.email || "Signed in"}
              </p>
            </div>
          </div>

          <div
            className="flex flex-wrap items-center gap-2 lg:pr-20"
            style={{ fontFamily: "var(--font-roboto), sans-serif" }}
          >
            <nav className="flex items-center gap-1 rounded-xl border border-white/10 bg-white/[0.03] p-1 backdrop-blur-xl">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <Link
                    key={tab.id}
                    to={tab.href}
                    className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-all ${
                      isActive
                        ? "text-white shadow-md"
                        : "text-neutral-400 hover:bg-white/[0.05] hover:text-white"
                    }`}
                    style={
                      isActive
                        ? {
                            backgroundColor: "var(--accent-color)",
                            boxShadow: "0 4px 14px var(--accent-glow)",
                          }
                        : undefined
                    }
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
              className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs font-semibold text-neutral-300 transition-colors hover:border-white/25 hover:bg-white/10 hover:text-white cursor-pointer"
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

      <AvatarPickerModal
        isOpen={avatarModalOpen}
        onClose={() => setAvatarModalOpen(false)}
      />
    </div>
  );
}
