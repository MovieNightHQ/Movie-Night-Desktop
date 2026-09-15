"use client";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

export function MovieCardSkeleton() {
  return (
    <div className="flex flex-col w-[168px] min-w-[168px] md:w-[196px] md:min-w-[196px]">
      <div className="relative aspect-2/3 overflow-hidden rounded-2xl mb-3">
        <Skeleton height="100%" className="absolute inset-0" />
      </div>
      <div className="flex flex-col gap-2 px-1">
        <Skeleton height={20} width="80%" />
        <div className="flex flex-col gap-1">
          <Skeleton height={15} width="60%" />
          <Skeleton height={15} width="40%" />
        </div>
      </div>
    </div>
  );
}

export function MovieMiniCardSkeleton() {
  return (
    <div className="bg-neutral-900/40 ring-1 ring-white/10 rounded-2xl overflow-hidden">
      <div className="relative aspect-2/3 w-full">
        <Skeleton height="100%" className="absolute inset-0" />
      </div>
      <div className="p-3 text-left">
        <Skeleton height={16} width="80%" className="mb-1" />
        <Skeleton height={14} width="40%" />
      </div>
    </div>
  );
}

export function CastCardSkeleton() {
  return (
    <div className="bg-neutral-900/40 ring-1 ring-white/10 rounded-2xl overflow-hidden">
      <div className="relative aspect-2/3 w-full">
        <Skeleton height="100%" className="absolute inset-0" />
      </div>
      <div className="p-3 text-center">
        <Skeleton height={16} width="70%" className="mx-auto" />
        <Skeleton height={14} width="50%" className="mx-auto mt-1" />
      </div>
    </div>
  );
}

export function BannerSkeleton() {
  return (
    <div className="w-full h-96 min-h-[480px] relative p-4">
      <div className="w-full h-full rounded-2xl bg-neutral-900/60 ring-1 ring-neutral-800 p-8 flex flex-col justify-end overflow-hidden relative">
        <Skeleton height="100%" className="absolute inset-0" />
        <div className="relative z-10 space-y-4 max-w-xl">
          <Skeleton height={48} width="70%" />
          <div className="flex gap-2">
            <Skeleton height={24} width={80} />
            <Skeleton height={24} width={60} />
            <Skeleton height={24} width={100} />
          </div>
          <Skeleton height={18} count={3} />
          <Skeleton height={40} width={140} borderRadius={8} />
        </div>
      </div>
    </div>
  );
}

export function SectionSkeleton() {
  return (
    <section className="px-4 sm:px-6 lg:px-8 py-5 md:py-7 relative">
      <div className="flex items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-3">
          <div className="w-1 h-7 md:h-8 bg-red-700/20 rounded-full" />
          <Skeleton height={32} width={200} />
        </div>
        <Skeleton height={16} width={64} />
      </div>
      <div className="flex gap-3 md:gap-4 overflow-x-hidden pb-8 pt-1">
        {[...Array(6)].map((_, i) => (
          <MovieCardSkeleton key={i} />
        ))}
      </div>
    </section>
  );
}

export function MovieDetailPageSkeleton() {
  return (
    <main className="min-h-screen bg-black text-white pb-10">
      <section className="relative min-h-[min(72vh,780px)] px-4 sm:px-6 lg:px-8 pt-5 pb-10">
        <div className="mb-6">
          <Skeleton height={36} width={80} borderRadius={8} />
        </div>
        <div className="flex flex-col lg:flex-row gap-6 lg:gap-10 items-center lg:items-end mt-6 lg:mt-10">
          <div className="w-[180px] sm:w-[220px] lg:w-[240px] shrink-0">
            <div className="aspect-2/3 w-full rounded-2xl overflow-hidden ring-1 ring-white/10">
              <Skeleton height="100%" />
            </div>
          </div>

          <div className="flex-1 flex flex-col gap-5 text-center lg:text-left max-w-3xl w-full">
            <Skeleton height={16} width={120} className="mx-auto lg:mx-0" />
            <Skeleton height={56} width="85%" className="mx-auto lg:mx-0" />

            <div className="flex flex-wrap gap-2 justify-center lg:justify-start">
              <Skeleton height={28} width={90} borderRadius={16} />
              <Skeleton height={28} width={80} borderRadius={16} />
              <Skeleton height={28} width={110} borderRadius={16} />
            </div>

            <div className="flex flex-wrap gap-2 justify-center lg:justify-start">
              <Skeleton height={24} width={70} borderRadius={12} />
              <Skeleton height={24} width={85} borderRadius={12} />
              <Skeleton height={24} width={65} borderRadius={12} />
            </div>

            <div className="space-y-2 max-w-2xl mx-auto lg:mx-0 w-full">
              <Skeleton height={16} count={4} />
            </div>

            <div className="flex flex-wrap gap-3 justify-center lg:justify-start items-center pt-2">
              <Skeleton height={48} width={150} borderRadius={8} />
              <Skeleton height={48} width={140} borderRadius={8} />
            </div>
          </div>
        </div>
      </section>

      <section className="px-4 sm:px-6 lg:px-8 py-8">
        <Skeleton height={28} width={180} className="mb-4" />
        <div className="flex gap-4 overflow-hidden">
          {[...Array(6)].map((_, i) => (
            <MovieCardSkeleton key={i} />
          ))}
        </div>
      </section>
    </main>
  );
}

export function ActorDetailPageSkeleton() {
  return (
    <main className="min-h-screen bg-black text-white py-8 px-4 md:px-10 lg:px-20">
      <div className="container mx-auto">
        <div className="mb-6">
          <Skeleton height={36} width={80} borderRadius={8} />
        </div>
        <div className="flex flex-col gap-12 mt-7">
          <div className="w-full flex flex-col md:flex-row gap-10">
            <div className="relative aspect-2/3 w-full max-w-80 rounded-2xl overflow-hidden ring-1 ring-white/10 shrink-0">
              <Skeleton height="100%" />
            </div>
            <div className="bg-neutral-900/40 w-full rounded-2xl p-6 ring-1 ring-white/10 space-y-4">
              <Skeleton height={48} width="60%" />
              <Skeleton height={24} width={140} />
              <div className="space-y-3 pt-2">
                <Skeleton height={18} width="40%" />
                <Skeleton height={18} width="35%" />
                <Skeleton height={18} width="50%" />
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <Skeleton height={32} width={160} />
            <Skeleton height={18} count={6} />
          </div>

          <div className="space-y-6 pt-6">
            <Skeleton height={36} width={200} className="mx-auto" />
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {[...Array(12)].map((_, i) => (
                <MovieMiniCardSkeleton key={i} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

export function CategoryPageSkeleton() {
  return (
    <div className="overflow-x-hidden bg-black min-h-screen">
      <main className="grow pt-6 px-4 md:px-8 lg:px-16 mb-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 border-b border-white/5 pb-8">
          <div className="space-y-3">
            <Skeleton height={48} width={260} />
            <Skeleton height={18} width={360} />
          </div>
          <Skeleton height={44} width={180} borderRadius={12} />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 gap-y-8 justify-items-center">
          {[...Array(18)].map((_, i) => (
            <MovieCardSkeleton key={i} />
          ))}
        </div>
      </main>
    </div>
  );
}

export function ExplorePageSkeleton() {
  return (
    <div className="w-full min-h-full bg-black text-white p-4 sm:p-6 lg:p-8">
      <div className="mb-8 border-b border-white/5 pb-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="space-y-2">
          <Skeleton height={40} width={240} />
          <Skeleton height={16} width={300} />
        </div>
        <Skeleton height={40} width={200} borderRadius={12} />
      </div>

      <div className="flex flex-col lg:flex-row-reverse gap-8 items-start w-full">
        <aside className="w-full lg:w-72 xl:w-80 shrink-0">
          <div className="bg-neutral-900/40 border border-neutral-800 rounded-3xl p-6 space-y-6">
            <Skeleton height={24} width={140} />
            <Skeleton height={40} width="100%" borderRadius={12} />
            <Skeleton height={120} width="100%" borderRadius={12} />
            <Skeleton height={40} width="100%" borderRadius={12} />
          </div>
        </aside>

        <main className="flex-1 w-full">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 sm:gap-6 justify-items-center">
            {[...Array(16)].map((_, i) => (
              <MovieCardSkeleton key={i} />
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}

export function SearchPageSkeleton() {
  return (
    <main className="min-h-screen bg-black text-white pt-32 pb-20 px-4 md:px-10 lg:px-20">
      <div className="container mx-auto">
        <div className="mb-8 md:mb-16 flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/5 pb-8">
          <div className="space-y-3">
            <Skeleton height={48} width={320} />
            <Skeleton height={16} width={200} />
          </div>
          <Skeleton height={44} width={180} borderRadius={12} />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 gap-y-6 justify-items-center">
          {[...Array(18)].map((_, i) => (
            <MovieCardSkeleton key={i} />
          ))}
        </div>
      </div>
    </main>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="flex flex-col gap-5">
      <div className="h-28 rounded-2xl bg-neutral-900/40 ring-1 ring-neutral-800 p-6">
        <Skeleton height={14} width={120} className="mb-2" />
        <Skeleton height={32} width={280} />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="h-28 rounded-2xl bg-neutral-900/40 ring-1 ring-neutral-800 p-4 flex flex-col justify-between"
          >
            <Skeleton height={20} width={100} />
            <Skeleton height={36} width={50} />
          </div>
        ))}
      </div>
      <div className="h-64 rounded-2xl bg-neutral-900/40 ring-1 ring-neutral-800 p-5 space-y-4">
        <Skeleton height={28} width={160} />
        <Skeleton height={40} count={3} />
      </div>
    </div>
  );
}

export function StreamButtonSkeleton() {
  return (
    <div className="flex items-center gap-2 px-3 md:px-4 py-2 rounded-lg bg-neutral-800/50 w-32 animate-pulse">
      <Skeleton circle width={24} height={24} />
      <Skeleton width={60} height={16} />
    </div>
  );
}
