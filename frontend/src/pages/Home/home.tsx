import Carousel from "@/pages/Home/components/Carousel";
import Section from "@/components/layout/sections";
import Loading from "@/components/modals/loading";
import { useHomeSections } from "@/hooks/useHomeSections";

export default function Home() {
  const { data: sections = [], isLoading } = useHomeSections();

  if (isLoading) {
    return <Loading />;
  }

  return (
    <div className="overflow-x-hidden bg-black">
      <Carousel />
      <div className="pt-4">
        {sections.map((section) => (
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
