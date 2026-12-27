import Skeleton from "react-loading-skeleton";

export function CaruselSkeleton() {
  return (
    <div className="relative h-[560px] w-full overflow-hidden bg-black">
      <Skeleton height="100%" className="absolute inset-0 opacity-25" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-52 bg-gradient-to-t from-black via-black/60 to-transparent" />
      <div className="absolute inset-0 flex flex-col justify-end px-8 pb-12 pt-8 md:px-12 md:pb-14">
        <div className="max-w-2xl space-y-3.5">
          <Skeleton height={24} width={180} borderRadius={999} />
          <Skeleton height={54} width="65%" />
          <Skeleton height={18} width={220} />
          <Skeleton height={14} count={3} width="85%" />
          <div className="pt-2">
            <Skeleton height={42} width={132} borderRadius={12} />
          </div>
        </div>
      </div>
    </div>
  );
}
