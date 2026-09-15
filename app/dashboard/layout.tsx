"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, usePathname } from "next/navigation";
import { useUserStore } from "@/store/useUserStore";
import { generateUserAvatar } from "@/lib/generateMovieAvatar";
import { logoutUser } from "@/lib/services/authManager";
import { FaHeart, FaSignOutAlt, FaUser } from "react-icons/fa";
import { CgPlayList } from "react-icons/cg";

const tabs = [
  { id: "overview", href: "/dashboard", label: "Overview", icon: FaUser },
  { id: "bookmark", href: "/dashboard/bookmark", label: "Bookmarks", icon: FaHeart },
  { id: "playlist", href: "/dashboard/playlist", label: "Playlists", icon: CgPlayList },
] as const;

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const userStore = useUserStore((state) => state.user);
  const clearUser = useUserStore((state) => state.clearUser);
  const pathname = usePathname();
  const router = useRouter();
  const [booting, setBooting] = useState(true);

  const activeTab =
    pathname === "/dashboard/bookmark"
      ? "bookmark"
      : pathname?.startsWith("/dashboard/playlist")
        ? "playlist"
        : "overview";

  useEffect(() => {
    setBooting(false);
  }, []);

  const handleLogout = async () => {
    try {
      await logoutUser();
    } catch (err) {
      console.error("Logout error:", err);
    }
    clearUser();
    router.push("/account/login");
  };

  if (booting) {
    return (
      <div className="w-full min-h-full bg-black text-white p-4 sm:p-6 lg:p-8">
        <div className="mb-6 h-[88px] rounded-2xl bg-neutral-900/40 ring-1 ring-neutral-800 animate-pulse" />
        <div className="h-48 rounded-2xl bg-neutral-900/30 ring-1 ring-neutral-800 animate-pulse" />
      </div>
    );
  }

  return (
    <div className="relative w-full min-h-full bg-black text-white p-4 sm:p-6 lg:p-8 selection:bg-red-600/30">
      <div className="pointer-events-none absolute top-0 left-1/3 h-64 w-64 rounded-full bg-red-900/10 blur-[120px]" />

      <header className="relative z-10 mb-6 border-b border-white/5 pb-5">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex items-center gap-4 min-w-0">
            <div className="h-10 w-1.5 shrink-0 rounded-full bg-red-600 shadow-[0_0_15px_rgba(220,38,38,0.5)]" />
            <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-red-600/40 bg-neutral-900 shadow-[0_0_15px_rgba(220,38,38,0.2)]">
              <Image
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
                    href={tab.href}
                    className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-all ${
                      isActive
                        ? "bg-red-600 text-white shadow-lg shadow-red-950/50"
                        : "text-neutral-400 hover:bg-neutral-900/80 hover:text-white"
                    }`}
                  >
                    <Icon className={tab.id === "playlist" ? "text-lg" : "text-sm"} />
                    {tab.label}
                  </Link>
                );
              })}
            </nav>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold text-neutral-400 ring-1 ring-neutral-800 transition-all hover:bg-red-600/10 hover:text-red-400 hover:ring-red-600/30"
            >
              <FaSignOutAlt />
              Log out
            </button>
          </div>
        </div>
      </header>

      <div className="relative z-10">{children}</div>
    </div>
  );
}
