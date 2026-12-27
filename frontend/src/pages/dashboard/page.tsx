import { useNavigate } from "react-router-dom";
import {
  FaCheckCircle,
  FaClock,
  FaCompass,
  FaHistory,
  FaPlayCircle,
  FaTimesCircle,
} from "react-icons/fa";
import { IoSparkles } from "react-icons/io5";
import DashboardMovieCard from "@/components/cards/DashboardMovieCard";
import { useDashboardOverview } from "@/hooks/useDashboardData";
import { routes } from "@/lib/routes";
import { DashboardSkeleton } from "@/pages/dashboard/components/skeleton/DashboardSkeleton";
import { useAppConfigStore } from "@/store/useAppConfigStore";
import { useUserStore } from "@/store/useUserStore";

const STATS = [
  {
    key: "Watch Later",
    label: "Watch Later",
    hint: "Queued titles",
    color: "#3b82f6",
    icon: FaClock,
  },
  {
    key: "Watching",
    label: "Watching",
    hint: "In progress",
    color: "#10b981",
    icon: FaPlayCircle,
  },
  {
    key: "Completed",
    label: "Completed",
    hint: "Finished titles",
    color: "#a855f7",
    icon: FaCheckCircle,
  },
  {
    key: "Dropped",
    label: "Dropped",
    hint: "Paused or skipped",
    color: "#ef4444",
    icon: FaTimesCircle,
  },
] as const;

export default function DashboardPage() {
  const navigate = useNavigate();
  const userStore = useUserStore((state) => state.user);
  const nightGuideEnabled = useAppConfigStore(
    (state) => state.config.features.nightGuide,
  );
  const { data, isLoading } = useDashboardOverview();

  const status = data?.status ?? {};
  const newBookmarks = data?.newBookmarks ?? [];
  const firstName = (userStore?.name || "there").split(" ")[0];

  const totalSaved = STATS.reduce(
    (acc, item) => acc + (Number(status[item.key]) || 0),
    0,
  );

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Top Bento Row: Welcome + 2x2 Status Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-[1.15fr_1fr] gap-4 items-stretch">
        {/* Welcome & Library Summary */}
        <section className="relative flex flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-2xl">
          <div
            className="pointer-events-none absolute -top-20 -right-20 h-56 w-56 rounded-full blur-[120px] opacity-20"
            style={{ backgroundColor: "var(--accent-color)" }}
          />
          <div
            className="absolute inset-x-0 top-0 h-1"
            style={{
              background:
                "linear-gradient(90deg, var(--accent-color), transparent)",
            }}
          />

          <div className="relative z-10">
            <div
              className="flex flex-wrap items-center justify-between gap-2 mb-3"
              style={{ fontFamily: "var(--font-roboto), sans-serif" }}
            >
              <span
                className="text-[11px] font-bold uppercase tracking-[0.2em]"
                style={{ color: "var(--accent-color)" }}
              >
                Welcome back
              </span>
              <span className="rounded-full border border-white/10 bg-white/[0.05] px-3 py-1 text-[11px] font-semibold text-neutral-300">
                {totalSaved} {totalSaved === 1 ? "Title" : "Titles"} in Library
              </span>
            </div>

            <h2 className="text-3xl sm:text-4xl font-bold uppercase tracking-wide text-white leading-tight">
              Ready for tonight,{" "}
              <span style={{ color: "var(--accent-color)" }}>{firstName}</span>?
            </h2>
            <p
              className="mt-2 max-w-xl text-sm text-neutral-400 leading-relaxed"
              style={{ fontFamily: "var(--font-roboto), sans-serif" }}
            >
              Pick up where you left off, organize your watchlists, or discover
              something new to stream tonight.
            </p>
          </div>

          <div
            className="relative z-10 mt-6 space-y-4"
            style={{ fontFamily: "var(--font-roboto), sans-serif" }}
          >
            {/* Library Progress Bar */}
            {totalSaved > 0 && (
              <div className="space-y-1.5">
                <div className="flex h-2 w-full overflow-hidden rounded-full bg-white/[0.06]">
                  {STATS.map((s) => {
                    const count = Number(status[s.key]) || 0;
                    if (!count) return null;
                    const pct = (count / totalSaved) * 100;
                    return (
                      <div
                        key={s.key}
                        title={`${s.label}: ${count}`}
                        style={{
                          width: `${pct}%`,
                          backgroundColor: s.color,
                        }}
                        className="h-full transition-all duration-300"
                      />
                    );
                  })}
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => navigate(routes.explore())}
                className="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90 cursor-pointer"
                style={{
                  backgroundColor: "var(--accent-color)",
                  boxShadow: "0 4px 14px var(--accent-glow)",
                }}
              >
                <FaCompass size={13} />
                <span>Explore Catalog</span>
              </button>

              {nightGuideEnabled && (
                <button
                  type="button"
                  onClick={() => navigate(routes.nightguide())}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/12 bg-white/[0.04] hover:bg-white/10 px-4 py-2 text-xs font-semibold text-neutral-200 hover:text-white transition-colors cursor-pointer"
                >
                  <IoSparkles
                    size={13}
                    style={{ color: "var(--accent-color)" }}
                  />
                  <span>Ask NightGuide AI</span>
                </button>
              )}
            </div>
          </div>
        </section>

        {/* 2x2 Status Grid */}
        <section
          className="grid grid-cols-2 gap-3"
          style={{ fontFamily: "var(--font-roboto), sans-serif" }}
        >
          {STATS.map((stat) => {
            const Icon = stat.icon;
            const count = Number(status[stat.key]) || 0;
            const pct = totalSaved > 0 ? Math.round((count / totalSaved) * 100) : 0;
            return (
              <button
                key={stat.key}
                type="button"
                onClick={() =>
                  navigate(
                    `${routes.dashboardBookmarks()}?status=${encodeURIComponent(stat.key)}`,
                  )
                }
                className="group flex flex-col justify-between rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-left transition-all hover:border-white/25 hover:bg-white/[0.06] cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="flex h-8 w-8 items-center justify-center rounded-xl border"
                    style={{
                      backgroundColor: `${stat.color}18`,
                      borderColor: `${stat.color}35`,
                      color: stat.color,
                    }}
                  >
                    <Icon size={14} />
                  </span>
                  <span className="text-[11px] font-semibold text-neutral-500">
                    {pct}%
                  </span>
                </div>

                <div className="mt-3">
                  <p className="text-2xl sm:text-3xl font-bold leading-none text-white">
                    {count}
                  </p>
                  <p className="mt-1 text-xs font-semibold text-neutral-300 group-hover:text-white">
                    {stat.label}
                  </p>
                  <p className="text-[11px] text-neutral-500">{stat.hint}</p>
                </div>
              </button>
            );
          })}
        </section>
      </div>

      {/* Recent Activity */}
      <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur-xl">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span
              className="h-5 w-1 rounded-full"
              style={{ backgroundColor: "var(--accent-color)" }}
            />
            <h2 className="text-xl font-bold uppercase tracking-wider text-white">
              Recent Activity
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate(routes.dashboardBookmarks())}
            className="text-xs font-semibold text-neutral-400 transition-colors hover:text-white cursor-pointer"
            style={{ fontFamily: "var(--font-roboto), sans-serif" }}
          >
            View all
          </button>
        </div>

        {newBookmarks.length === 0 ? (
          <div
            className="flex flex-col items-center justify-center rounded-xl border border-dashed border-white/10 py-12 text-neutral-500"
            style={{ fontFamily: "var(--font-roboto), sans-serif" }}
          >
            <FaHistory className="mb-3 text-3xl opacity-50" />
            <p className="text-sm text-neutral-400">No recent activity yet.</p>
            <button
              type="button"
              onClick={() => navigate(routes.explore())}
              className="mt-4 rounded-xl px-5 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90 cursor-pointer"
              style={{
                backgroundColor: "var(--accent-color)",
                boxShadow: "0 4px 14px var(--accent-glow)",
              }}
            >
              Explore catalog
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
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
