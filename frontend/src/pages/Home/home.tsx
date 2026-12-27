import SectionRow from "@/components/layout/SectionRow";
import { SectionSkeleton } from "@/components/Skeleton/Skeleton";
import type { SectionProps } from "@/constant/types";
import { useHomeSections } from "@/hooks/useHomeSections";
import { useSectionMovies } from "@/hooks/useSectionMovies";
import Carousel from "@/pages/Home/components/Carousel";

const SKELETON_COUNT = 3;

function HomeSection({
  endpoint,
  title,
}: Pick<SectionProps, "endpoint" | "title">) {
  const { data: movies = [], isLoading } = useSectionMovies(endpoint);

  if (isLoading) return <SectionSkeleton />;
  if (!movies.length) return null;

  return <SectionRow title={title} movies={movies} />;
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
          : sections.map(({ endpoint, title }) => (
              <HomeSection
                key={`${endpoint}-${title}`}
                endpoint={endpoint}
                title={title}
              />
            ))}
      </div>
    </div>
  );
}
