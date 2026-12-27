import { useNavigate } from "react-router-dom";
import {
  FaCheckCircle,
  FaClock,
  FaHistory,
  FaPlayCircle,
} from "react-icons/fa";
import DashboardMovieCard from "@/components/cards/DashboardMovieCard";
import { DashboardSkeleton } from "@/pages/dashboard/components/skeleton/DashboardSkeleton";
import { useDashboardOverview } from "@/hooks/useDashboardData";
import { routes } from "@/lib/routes";
import { useUserStore } from "@/store/useUserStore";

const STATS = [
  {
    key: "Watch Later",
    label: "Watch Later",
    hint: "Queued titles",
    href: "/dashboard/bookmark",
    icon: FaClock,
  },
  {
    key: "Watching",
    label: "Watching",
    hint: "In progress",
    href: "/dashboard/bookmark",
    icon: FaPlayCircle,
  },
  {
    key: "Completed",
    label: "Completed",
    hint: "Finished titles",
    href: "/dashboard/bookmark",
    icon: FaCheckCircle,
  },
] as const;

export default function DashboardPage() {
  const navigate = useNavigate();
  const userStore = useUserStore((state) => state.user);
  const { data, isLoading } = useDashboardOverview();

  const status = data?.status ?? {};
  const newBookmarks = data?.newBookmarks ?? [];
  const firstName = (userStore?.name || "there").split(" ")[0];

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  return (
    <div className="flex flex-col gap-5">
      <section className="relative overflow-hidden rounded-2xl bg-neutral-800/15 p-5 sm:p-6 ring-1 ring-neutral-800 backdrop-blur-2xl">
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-red-600 via-rose-600 to-transparent" />
        <p className="text-[10px] font-extrabold uppercase tracking-[0.22em] text-neutral-500">
          Welcome back
        </p>
        <h2
          className="mt-1 text-3xl sm:text-4xl font-black uppercase tracking-wider text-white"
          style={{ fontFamily: "var(--font-bebas)" }}
        >
          Ready for tonight, <span className="text-red-500">{firstName}</span>?
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-neutral-400">
          Pick up a bookmark, open a playlist, or jump into the catalog for
          something new.
        </p>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {STATS.map((stat) => {
          const Icon = stat.icon;
          return (
            <button
              key={stat.key}
              type="button"
              onClick={() => navigate(stat.href)}
              className="group rounded-2xl bg-neutral-900/40 p-4 text-left ring-1 ring-neutral-800 transition-all hover:bg-neutral-900/70 hover:ring-red-600/40"
            >
              <div className="mb-3 flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-600/10 text-red-500 ring-1 ring-red-600/20">
                  <Icon />
                </span>
                <span className="text-sm font-semibold text-neutral-200 group-hover:text-white">
                  {stat.label}
                </span>
              </div>
              <p
                className="text-3xl font-black leading-none"
                style={{ fontFamily: "var(--font-bebas)" }}
              >
                {status[stat.key] || 0}
              </p>
              <p className="mt-1 text-[11px] uppercase tracking-widest text-neutral-500">
                {stat.hint}
              </p>
            </button>
          );
        })}
      </section>

      <section className="rounded-2xl bg-neutral-900/30 p-4 sm:p-5 ring-1 ring-neutral-800">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2
            className="text-2xl font-bold uppercase tracking-widest"
            style={{ fontFamily: "var(--font-bebas)" }}
          >
            Recent Activity
          </h2>
          <button
            type="button"
            onClick={() => navigate(routes.dashboardBookmarks())}
            className="text-[11px] font-bold uppercase tracking-widest text-neutral-500 transition-colors hover:text-red-400"
          >
            View all
          </button>
        </div>

        {newBookmarks.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-neutral-800 py-12 text-neutral-500">
            <FaHistory className="mb-3 text-3xl opacity-50" />
            <p className="text-sm">No recent activity yet.</p>
            <button
              type="button"
              onClick={() => navigate(routes.explore())}
              className="mt-4 rounded-xl bg-red-600 px-5 py-2 text-xs font-bold uppercase tracking-wider text-white shadow-lg shadow-red-950/40 transition-colors hover:bg-red-500"
            >
              Explore catalog
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {newBookmarks.map((bookmark: any) => (
              <DashboardMovieCard
                key={bookmark.created_at}
                {...bookmark.movies}
                status={bookmark.status}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
