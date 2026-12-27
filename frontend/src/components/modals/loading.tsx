import { BannerSkeleton, SectionSkeleton } from "@/components/ui/Skeleton";

export default function Loading() {
  return (
    <div className="bg-black min-h-screen overflow-x-hidden">
      <BannerSkeleton />
      <div className="pt-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <SectionSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}
