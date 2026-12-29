import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { PlayerPageSkeleton } from "@/components/player/PlayerPageSkeleton";
import StreamPlayerLayout from "@/components/player/StreamPlayerLayout";
import NotFoundMessage from "@/components/ui/NotFoundMessage";
import { useMovieDetails } from "@/hooks/useMovieDetails";
import { useWatchServers } from "@/hooks/useWatchServers";
import { decodeId } from "@/lib/hash";

export default function MoviePlayerPage() {
  const { id: encodedId = "" } = useParams<{ id: string }>();
  const id = decodeId(encodedId);

  const { movie, loading } = useMovieDetails(id);
  const { sources, loading: streamsLoading } = useWatchServers(
    "movie",
    Boolean(id),
  );
  const [selectedUrl, setSelectedUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedUrl && sources.length > 0 && sources[0].full_url) {
      setSelectedUrl(sources[0].full_url);
    }
  }, [sources, selectedUrl]);

  if (loading) {
    return <PlayerPageSkeleton />;
  }

  if (!id || !movie) {
    return <NotFoundMessage message="Content not found" />;
  }

  const embedUrl = selectedUrl ? `${selectedUrl}${id}` : null;

  return (
    <StreamPlayerLayout
      title={movie.title || "Unknown Content"}
      tmdbId={id}
      mediaType="movie"
      backLabel="Back to details"
      embedUrl={embedUrl}
      sources={sources}
      streamsLoading={streamsLoading}
      isSourceActive={(source) =>
        Boolean(source.full_url && selectedUrl === source.full_url)
      }
      onSelectSource={(source) => {
        if (source.full_url) setSelectedUrl(source.full_url);
      }}
    />
  );
}
