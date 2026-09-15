import type { ReactNode } from "react";

export default function DetailsSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="px-4 sm:px-6 lg:px-8 py-6 md:py-8">
      <div className="flex items-center gap-3 mb-4 md:mb-5">
        <span className="w-1 h-7 md:h-8 rounded-full bg-red-600 shadow-[0_0_12px_rgba(220,38,38,0.55)] shrink-0" />
        <h2 className="text-2xl md:text-3xl text-white tracking-wide truncate">
          {title}
        </h2>
      </div>
      {children}
    </section>
  );
}
