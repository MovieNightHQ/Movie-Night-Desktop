import { Link, useLocation } from "react-router-dom";
import {
  LuClapperboard,
  LuCompass,
  LuDownload,
  LuListVideo,
  LuSparkles,
  LuInfo,
  LuUser,
  LuPanelLeftClose,
  LuPanelLeftOpen,
} from "react-icons/lu";
import { categories } from "@/constants";
import AppImage from "./AppImage";
import DesktopHeader from "./DesktopHeader";
import DesktopTrayControls from "./DesktopTrayControls";
import { useDownloadStore } from "@/store/useDownloadStore";
import { useUserStore } from "@/store/useUserStore";
import { usePreferencesStore } from "@/store/usePreferencesStore";
import { useAppConfigStore } from "@/store/useAppConfigStore";

function navClass(isActive: boolean, collapsed: boolean) {
  return `relative flex items-center rounded-xl text-[13px] font-medium transition-colors duration-150 group ${
    collapsed ? "justify-center h-9 w-9 mx-auto" : "gap-3 px-3 py-2 w-full"
  } ${
    isActive
      ? "bg-white/[0.08] text-white"
      : "text-neutral-400 hover:text-white hover:bg-white/[0.05]"
  }`;
}

function NavTooltip({ label, show }: { label: string; show: boolean }) {
  if (!show) return null;
  return (
    <span className="pointer-events-none absolute left-full top-1/2 z-50 ml-3 -translate-y-1/2 whitespace-nowrap rounded-md border border-white/10 bg-neutral-950 px-2 py-1 text-[11px] font-medium text-neutral-200 opacity-0 shadow-lg transition-opacity duration-150 group-hover:opacity-100">
      {label}
    </span>
  );
}

export default function DesktopSidebar({
  onOpenQuickSearch,
  onOpenShortcuts,
}: {
  onOpenQuickSearch?: () => void;
  onOpenShortcuts?: () => void;
}) {
  const { pathname } = useLocation();
  const storeUserName = useUserStore((state) => state.user);
  const userName = storeUserName?.name;
  const collapsed = usePreferencesStore((state) => state.sidebarCollapsed);
  const toggleSidebar = usePreferencesStore((state) => state.toggleSidebar);
  const setSidebarCollapsed = usePreferencesStore(
    (state) => state.setSidebarCollapsed,
  );
  const features = useAppConfigStore((state) => state.config.features);
  const downloadJobs = useDownloadStore((state) => state.jobs);
  const activeDownloads = downloadJobs.filter(
    (j) =>
      j.status === "starting" ||
      j.status === "downloading" ||
      j.status === "merging",
  );

  const accountHref = userName ? "/dashboard" : "/account/login";
  const accountActive =
    pathname.startsWith("/account") || pathname.startsWith("/dashboard");

  const mainNav = [
    { label: "Home", href: "/", icon: LuClapperboard, enabled: true },
    { label: "Explore", href: "/explore", icon: LuCompass, enabled: true },
    {
      label: "Playlist",
      href: "/playlist",
      icon: LuListVideo,
      enabled: features.playlists,
    },
    {
      label: "NightGuide AI",
      href: "/nightguide",
      icon: LuSparkles,
      enabled: features.nightGuide,
    },
    {
      label: "Downloads",
      href: "/downloads",
      icon: LuDownload,
      enabled: features.downloads,
    },
    { label: "About", href: "/about", icon: LuInfo, enabled: true },
  ].filter((item) => item.enabled);

  return (
    <aside
      className={`hidden lg:flex flex-col h-full shrink-0 select-none text-white z-40 border-r border-white/8 bg-black transition-[width] duration-200 ease-out overflow-visible ${
        collapsed ? "w-[68px]" : "w-56"
      }`}
      style={{ fontFamily: "var(--font-roboto), sans-serif" }}
    >
      <div className="flex h-full min-h-0 flex-col px-2.5 py-3">
        <div
          className={`mb-3 flex items-center ${
            collapsed ? "justify-center" : "gap-2.5 px-1"
          }`}
        >
          <Link
            to="/"
            className="flex items-center gap-2.5 min-w-0 group"
            title="Movie Night"
          >
            <div className="relative w-8 h-8 shrink-0 rounded-lg border border-white/10 bg-neutral-950 flex items-center justify-center">
              <AppImage
                src="/favicon.png"
                alt="Movie Night"
                width={28}
                height={28}
                className="object-contain"
              />
            </div>
            {!collapsed && (
              <span
                className="text-lg font-bold tracking-widest uppercase text-white truncate group-hover:text-neutral-300 transition-colors"
                style={{ fontFamily: "var(--font-bebas)" }}
              >
                Movie Night
              </span>
            )}
          </Link>
        </div>

        <div className="mb-4">
          <DesktopHeader
            collapsed={collapsed}
            onExpand={() => setSidebarCollapsed(false)}
            onOpenQuickSearch={onOpenQuickSearch}
          />
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overflow-x-visible scrollbar-hide">
          {!collapsed && (
            <span className="px-3 mb-1.5 block text-[10px] font-semibold uppercase tracking-widest text-neutral-600">
              Menu
            </span>
          )}
          <nav className="space-y-0.5">
            {mainNav.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname === item.href ||
                    (item.href !== "/" && pathname.startsWith(item.href));

              return (
                <Link
                  key={item.href}
                  to={item.href}
                  title={collapsed ? item.label : undefined}
                  className={navClass(isActive, collapsed)}
                >
                  {isActive && (
                    <span
                      className="absolute left-0.5 top-1/2 h-4 w-0.5 -translate-y-1/2 rounded-full"
                      style={{ backgroundColor: "var(--accent-color)" }}
                    />
                  )}
                  <Icon
                    size={16}
                    strokeWidth={1.75}
                    className={
                      isActive ? "" : "text-neutral-500 group-hover:text-white"
                    }
                    style={isActive ? { color: "var(--accent-color)" } : undefined}
                  />
                  {!collapsed && (
                    <span className="flex-1 truncate">{item.label}</span>
                  )}
                  {item.href === "/downloads" && activeDownloads.length > 0 && (
                    <span
                      className={`${
                        collapsed
                          ? "absolute -top-1 -right-1 h-4 min-w-4 px-1 text-[9px]"
                          : "px-1.5 py-0.5 text-[10px]"
                      } flex items-center justify-center rounded-full font-bold text-white`}
                      style={{ backgroundColor: "var(--accent-color)" }}
                    >
                      {activeDownloads.length}
                    </span>
                  )}
                  <NavTooltip label={item.label} show={collapsed} />
                </Link>
              );
            })}
          </nav>

          <div className={`${collapsed ? "mt-3" : "mt-5"}`}>
            {!collapsed && (
              <span className="px-3 mb-1.5 block text-[10px] font-semibold uppercase tracking-widest text-neutral-600">
                Feeds
              </span>
            )}
            {collapsed && <div className="mx-auto mb-2 h-px w-6 bg-white/8" />}
            <div className="space-y-0.5">
              {categories.map((cat) => {
                const Icon = cat.icon;
                const isActive = pathname === cat.href;
                return (
                  <Link
                    key={cat.href}
                    to={cat.href}
                    title={collapsed ? cat.name : undefined}
                    className={navClass(isActive, collapsed)}
                  >
                    {isActive && (
                      <span
                        className="absolute left-0.5 top-1/2 h-4 w-0.5 -translate-y-1/2 rounded-full"
                        style={{ backgroundColor: "var(--accent-color)" }}
                      />
                    )}
                    <Icon
                      size={15}
                      strokeWidth={1.75}
                      className={
                        isActive ? "" : "text-neutral-500 group-hover:text-white"
                      }
                      style={isActive ? { color: "var(--accent-color)" } : undefined}
                    />
                    {!collapsed && <span>{cat.name}</span>}
                    <NavTooltip label={cat.name} show={collapsed} />
                  </Link>
                );
              })}
            </div>
          </div>
        </div>

        <div className="mt-2 shrink-0 space-y-2 border-t border-white/5 pt-2">
          {/* Desktop Controls Tray */}
          <DesktopTrayControls
            collapsed={collapsed}
            onOpenShortcuts={() => onOpenShortcuts?.()}
          />

          {features.auth && (
            <Link
              to={accountHref}
              title={collapsed ? "Account" : undefined}
              className={navClass(accountActive, collapsed)}
            >
              {accountActive && (
                <span
                  className="absolute left-0.5 top-1/2 h-4 w-0.5 -translate-y-1/2 rounded-full"
                  style={{ backgroundColor: "var(--accent-color)" }}
                />
              )}
              {storeUserName?.avatar ? (
                <div className="relative h-5 w-5 shrink-0 overflow-hidden rounded-md border border-white/15">
                  <AppImage
                    src={storeUserName.avatar}
                    alt={userName || "Account"}
                    width={20}
                    height={20}
                    className="h-full w-full object-cover"
                  />
                </div>
              ) : (
                <LuUser
                  size={15}
                  strokeWidth={1.75}
                  className={
                    accountActive
                      ? ""
                      : "text-neutral-500 group-hover:text-white"
                  }
                  style={
                    accountActive ? { color: "var(--accent-color)" } : undefined
                  }
                />
              )}
              {!collapsed && (
                <span className="truncate">{userName || "Account"}</span>
              )}
              <NavTooltip label={userName || "Account"} show={collapsed} />
            </Link>
          )}

          <button
            type="button"
            onClick={toggleSidebar}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className={navClass(false, collapsed)}
          >
            {collapsed ? (
              <LuPanelLeftOpen size={16} strokeWidth={1.75} />
            ) : (
              <>
                <LuPanelLeftClose size={16} strokeWidth={1.75} />
                <span>Collapse</span>
              </>
            )}
            <NavTooltip label="Expand" show={collapsed} />
          </button>
        </div>
      </div>
    </aside>
  );
}
