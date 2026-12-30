import { useEffect, useRef, useState } from "react";
import SectionRow from "@/components/layout/SectionRow";
import { SectionSkeleton } from "@/components/Skeleton/Skeleton";
import type { SectionProps } from "@/types";
import { useHomeSections } from "@/hooks/useHomeSections";
import { useSectionMovies } from "@/hooks/useSectionMovies";
import Carousel from "@/pages/Home/components/Carousel";

const SKELETON_COUNT = 3;

function HomeSection({
  endpoint,
  title,
  eager = false,
}: Pick<SectionProps, "endpoint" | "title"> & { eager?: boolean }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(eager);

  useEffect(() => {
    if (inView) return;
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: "350px 0px" },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [inView]);

  const { data: movies = [], isLoading } = useSectionMovies(endpoint, inView);

  if (!inView || isLoading) {
    return (
      <div ref={containerRef}>
        <SectionSkeleton />
      </div>
    );
  }
  if (!movies.length) return null;

  return (
    <div ref={containerRef}>
      <SectionRow title={title} movies={movies} />
    </div>
  );
}

export default function Home() {
  const { data: sections = [], isLoading } = useHomeSections();

  return (
    <div className="overflow-x-hidden bg-black">
      <Carousel />
      <div className="pt-4">
        {isLoading
          ? Array.from({ length: SKELETON_COUNT }, (_, i) => (
              <SectionSkeleton key={i} />
            ))
          : sections.map(({ endpoint, title }, index) => (
              <HomeSection
                key={`${endpoint}-${title}`}
                endpoint={endpoint}
                title={title}
                eager={index < 2}
              />
            ))}
      </div>
    </div>
  );
}
