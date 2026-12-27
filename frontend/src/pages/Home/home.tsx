import Section from "@/components/layout/sections";
import { SectionSkeleton } from "@/components/ui/Skeleton";
import { useHomeSections } from "@/hooks/useHomeSections";
import Carousel from "@/pages/Home/components/Carousel";

export default function Home() {
  const { data: sections = [], isLoading } = useHomeSections();

  return (
    <div className="overflow-x-hidden bg-black">
      <Carousel />
      <div className="pt-4">
        {isLoading
          ? [...Array(3)].map((_, idx) => <SectionSkeleton key={idx} />)
          : sections.map((section) => (
              <Section
                key={`${section.endpoint}-${section.title}`}
                endpoint={section.endpoint}
                title={section.title}
                slug={section.slug}
              />
            ))}
      </div>
    </div>
  );
}
