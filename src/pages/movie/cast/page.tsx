import { useParams } from "react-router-dom";
import CastList from "@/components/cards/CastCard";
import LoadingModel from "@/components/modals/LoadingModel";
import BackButton from "@/components/ui/BackButton";
import NotFoundMessage from "@/components/ui/NotFoundMessage";
import { useMovieDetails } from "@/hooks/useMovieDetails";
import { decodeId } from "@/lib/hash";

export default function MovieCastPage() {
  const { id: encodedId = "" } = useParams<{ id: string }>();
  const id = decodeId(encodedId);
  const { movie: data, loading } = useMovieDetails(id);

  if (loading) {
    return <LoadingModel message="Loading cast..." />;
  }

  if (!id || !data) {
    return <NotFoundMessage message="Movie not found." />;
  }

  return (
    <div className="min-h-screen bg-black text-white px-4 sm:px-6 lg:px-8 py-6">
      <div className="mt-5 mb-8">
        <p className="text-[11px] font-bold tracking-[0.22em] uppercase text-red-500 mb-2">
          Full cast
        </p>
        <h1 className="text-4xl md:text-5xl text-white mb-3">{data.title}</h1>
        <BackButton label="Back" />
      </div>
      <CastList cast={data.credits?.cast || []} navig="movie" />
    </div>
  );
}
