import BannerClientCard from "@/components/cards/BannerClientCards";
import { BannerSkeleton } from "@/components/ui/Skeleton";
import { useBannerMovies } from "@/hooks/useBannerMovies";

export default function Banner() {
  const { slides, genres, isLoading } = useBannerMovies();

  if (isLoading || !slides.length) {
    return <BannerSkeleton />;
  }

  return (
    <div className="w-full h-96 min-h-[480px] relative p-4">
      <BannerClientCard data={slides} genres={genres} />
    </div>
  );
}
