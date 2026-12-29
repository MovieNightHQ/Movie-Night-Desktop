import { useMemo, useState } from "react";
import {
  FaChevronDown,
  FaChevronLeft,
  FaChevronRight,
  FaChevronUp,
  FaFacebook,
  FaFilm,
  FaImdb,
  FaInstagram,
  FaLayerGroup,
  FaTiktok,
  FaTv,
  FaTwitter,
  FaYoutube,
} from "react-icons/fa6";
import { SiWikidata } from "react-icons/si";
import { useParams } from "react-router-dom";
import { ActorDetailPageSkeleton } from "./components/skeleton/ActorDetailPageSkeleton";
import AppImage from "@/components/ui/AppImage";
import BackButton from "@/components/ui/BackButton";
import ImagePreviewModal from "@/components/ui/ImagePreviewModal";
import MediaGrid from "@/components/ui/MediaGrid";
import NotFoundMessage from "@/components/ui/NotFoundMessage";
import ShareButton from "@/components/ui/ShareButton";
import { imageUrl } from "@movienighthq/tmdb";
import type { Movie, MovieSummary } from "@/types";
import { useActorDetails } from "@/hooks/useActorDetails";
import generateMovieAvatar from "@/lib/generateMovieAvatar";
import { decodeId } from "@/lib/hash";

type CreditFilter = "all" | "movie" | "tv";

function sortByReleaseDateDesc(a: MovieSummary, b: MovieSummary) {
  const dateA = a.release_date || a.first_air_date || "";
  const dateB = b.release_date || b.first_air_date || "";
  return dateB.localeCompare(dateA);
}

export default function ActorPage() {
  const { id: encodedId = "" } = useParams<{ id: string }>();
  const id = decodeId(encodedId);
  const { actor: data, loading } = useActorDetails(id);

  const [bioExpanded, setBioExpanded] = useState(false);
  const [creditFilter, setCreditFilter] = useState<CreditFilter>("all");
  const [previewSrc, setPreviewSrc] = useState<string | null>(null);
  const [photoPage, setPhotoPage] = useState(1);

  const photos = useMemo(
    () => data?.images?.profiles ?? [],
    [data],
  );
  const PHOTOS_PER_PAGE = 6;
  const totalPhotoPages = Math.max(1, Math.ceil(photos.length / PHOTOS_PER_PAGE));
  const pagedPhotos = useMemo(() => {
    const start = (photoPage - 1) * PHOTOS_PER_PAGE;
    return photos.slice(start, start + PHOTOS_PER_PAGE);
  }, [photos, photoPage]);

  const { movieCredits, tvCredits, allCredits } = useMemo(() => {
    const movies = [...(data?.movie_credits?.cast ?? [])].map((m) => ({
      ...m,
      media_type: "movie" as const,
    }));
    const tvs = [...(data?.tv_credits?.cast ?? [])].map((t) => ({
      ...t,
      media_type: "tv" as const,
    }));

    movies.sort(sortByReleaseDateDesc);
    tvs.sort(sortByReleaseDateDesc);
    const all = [...movies, ...tvs].sort(sortByReleaseDateDesc);

    return {
      movieCredits: movies as unknown as Movie[],
      tvCredits: tvs as unknown as Movie[],
      allCredits: all as unknown as Movie[],
    };
  }, [data]);

  const visibleCredits =
    creditFilter === "movie"
      ? movieCredits
      : creditFilter === "tv"
        ? tvCredits
        : allCredits;

  if (loading) {
    return <ActorDetailPageSkeleton />;
  }

  if (!id || !data) {
    return <NotFoundMessage message="Actor not found." />;
  }

  const fallbackAvatar = generateMovieAvatar(data.name || "Unknown");
  const imageSrc = data.profile_path
    ? imageUrl(data.profile_path, "h632")!
    : fallbackAvatar;
  const hasLongBio = (data.biography?.length ?? 0) > 360;

  return (
    <div className="relative min-h-full w-full bg-black text-white px-8 md:px-12 py-8 overflow-x-hidden">
      {/* Subtle ambient backdrop from actor portrait */}
      {data.profile_path && (
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[460px] overflow-hidden opacity-20">
          <AppImage
            src={imageSrc}
            alt=""
            fill
            className="object-cover object-top blur-3xl scale-110"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/75 to-black" />
        </div>
      )}

      <div className="relative z-10 space-y-12">
        <BackButton label="Back" />

        {/* Hero Profile Card */}
        <div className="flex flex-col lg:flex-row gap-8 items-start rounded-3xl border border-white/10 bg-neutral-900/50 p-6 md:p-8 backdrop-blur-2xl shadow-2xl">
          <button
            type="button"
            onClick={() => setPreviewSrc(imageSrc)}
            className="group relative aspect-2/3 w-full max-w-[260px] mx-auto lg:mx-0 rounded-2xl overflow-hidden shadow-2xl ring-1 ring-white/15 hover:ring-white/35 transition-all shrink-0 cursor-zoom-in"
          >
            <AppImage
              src={imageSrc}
              fallbackSrc={fallbackAvatar}
              alt={data.name}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-300"
              priority
            />
          </button>

          <div className="flex-1 min-w-0 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <span
                    className="w-1 h-7 rounded-full shadow-[0_0_12px_var(--accent-glow)]"
                    style={{ backgroundColor: "var(--accent-color)" }}
                  />
                  <span className="text-xs font-bold uppercase tracking-widest text-neutral-400">
                    {data.known_for_department || "Actor"}
                  </span>
                </div>
                <h1
                  className="text-4xl md:text-6xl font-black tracking-wide text-white leading-none"
                  style={{ fontFamily: "var(--font-bebas)" }}
                >
                  {data.name}
                </h1>
              </div>

              <ShareButton
                type="actor"
                id={data.id}
                title={data.name}
                image={imageSrc}
              />
            </div>

            {/* Metadata Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {data.birthday && (
                <div className="rounded-2xl border border-white/10 bg-black/40 px-4 py-3">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                    Born
                  </p>
                  <p className="text-sm font-semibold text-white mt-0.5">
                    {data.birthday}
                  </p>
                </div>
              )}

              {data.place_of_birth && (
                <div className="rounded-2xl border border-white/10 bg-black/40 px-4 py-3">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                    Place of Birth
                  </p>
                  <p className="text-sm font-semibold text-white mt-0.5 truncate" title={data.place_of_birth}>
                    {data.place_of_birth}
                  </p>
                </div>
              )}

              <div className="rounded-2xl border border-white/10 bg-black/40 px-4 py-3">
                <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                  Total Credits
                </p>
                <p className="text-sm font-semibold text-white mt-0.5">
                  {allCredits.length} Titles
                </p>
              </div>
            </div>

            {/* Biography */}
            <div className="space-y-2">
              <h2 className="text-xs font-bold uppercase tracking-widest text-neutral-400">
                Biography
              </h2>
              <p
                className={`text-sm md:text-base text-neutral-300 leading-relaxed whitespace-pre-line ${
                  !bioExpanded && hasLongBio ? "line-clamp-4" : ""
                }`}
              >
                {data.biography ||
                  "Oops! We couldn't find a biography for this actor at the moment."}
              </p>
              {hasLongBio && (
                <button
                  type="button"
                  onClick={() => setBioExpanded((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-300 hover:text-white transition-colors pt-1"
                  style={{ color: "var(--accent-color)" }}
                >
                  <span>{bioExpanded ? "Show less" : "Read more"}</span>
                  {bioExpanded ? (
                    <FaChevronUp size={11} />
                  ) : (
                    <FaChevronDown size={11} />
                  )}
                </button>
              )}
            </div>

            {/* External Socials */}
            {data.external_ids && (
              <div className="pt-4 border-t border-white/10 flex flex-wrap items-center gap-2.5">
                {data.external_ids.imdb_id && (
                  <a
                    href={`https://www.imdb.com/name/${data.external_ids.imdb_id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-9 h-9 flex items-center justify-center bg-white/5 border border-white/10 hover:bg-yellow-500 rounded-xl hover:text-black transition-all"
                    title="IMDb"
                  >
                    <FaImdb size={18} />
                  </a>
                )}
                {data.external_ids.instagram_id && (
                  <a
                    href={`https://www.instagram.com/${data.external_ids.instagram_id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-9 h-9 flex items-center justify-center bg-white/5 border border-white/10 hover:bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-600 rounded-xl hover:text-white transition-all"
                    title="Instagram"
                  >
                    <FaInstagram size={17} />
                  </a>
                )}
                {data.external_ids.facebook_id && (
                  <a
                    href={`https://www.facebook.com/${data.external_ids.facebook_id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-9 h-9 flex items-center justify-center bg-white/5 border border-white/10 hover:bg-blue-600 rounded-xl hover:text-white transition-all"
                    title="Facebook"
                  >
                    <FaFacebook size={17} />
                  </a>
                )}
                {data.external_ids.twitter_id && (
                  <a
                    href={`https://twitter.com/${data.external_ids.twitter_id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-9 h-9 flex items-center justify-center bg-white/5 border border-white/10 hover:bg-sky-500 rounded-xl hover:text-white transition-all"
                    title="Twitter"
                  >
                    <FaTwitter size={17} />
                  </a>
                )}
                {data.external_ids.tiktok_id && (
                  <a
                    href={`https://www.tiktok.com/@${data.external_ids.tiktok_id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-9 h-9 flex items-center justify-center bg-white/5 border border-white/10 hover:bg-black hover:border-white rounded-xl hover:text-white transition-all"
                    title="TikTok"
                  >
                    <FaTiktok size={16} />
                  </a>
                )}
                {data.external_ids.youtube_id && (
                  <a
                    href={`https://www.youtube.com/${data.external_ids.youtube_id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-9 h-9 flex items-center justify-center bg-white/5 border border-white/10 hover:bg-red-600 rounded-xl hover:text-white transition-all"
                    title="YouTube"
                  >
                    <FaYoutube size={17} />
                  </a>
                )}
                {data.external_ids.wikidata_id && (
                  <a
                    href={`https://www.wikidata.org/wiki/${data.external_ids.wikidata_id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-9 h-9 flex items-center justify-center bg-white/5 border border-white/10 hover:bg-[#003399] rounded-xl hover:text-white transition-all"
                    title="Wikidata"
                  >
                    <SiWikidata size={17} />
                  </a>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Photos Gallery */}
        {photos.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span
                  className="w-1 h-7 rounded-full shadow-[0_0_12px_var(--accent-glow)] shrink-0"
                  style={{ backgroundColor: "var(--accent-color)" }}
                />
                <h2
                  className="text-2xl md:text-3xl font-bold tracking-wide text-white"
                  style={{ fontFamily: "var(--font-bebas)" }}
                >
                  Photos ({photos.length})
                </h2>
              </div>

              {totalPhotoPages > 1 && (
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-neutral-400 mr-1">
                    {photoPage} / {totalPhotoPages}
                  </span>
                  <button
                    type="button"
                    aria-label="Previous photos page"
                    disabled={photoPage <= 1}
                    onClick={() => setPhotoPage((p) => Math.max(1, p - 1))}
                    className="w-8 h-8 rounded-full border border-white/10 bg-white/5 text-white flex items-center justify-center transition-all hover:bg-white/15 hover:border-white/25 disabled:opacity-25 disabled:pointer-events-none"
                  >
                    <FaChevronLeft size={12} />
                  </button>
                  <button
                    type="button"
                    aria-label="Next photos page"
                    disabled={photoPage >= totalPhotoPages}
                    onClick={() =>
                      setPhotoPage((p) => Math.min(totalPhotoPages, p + 1))
                    }
                    className="w-8 h-8 rounded-full border border-white/10 bg-white/5 text-white flex items-center justify-center transition-all hover:bg-white/15 hover:border-white/25 disabled:opacity-25 disabled:pointer-events-none"
                  >
                    <FaChevronRight size={12} />
                  </button>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
              {pagedPhotos.map((photo, idx) => {
                const src = imageUrl(photo.file_path, "h632")!;
                return (
                  <button
                    key={photo.file_path}
                    type="button"
                    onClick={() => setPreviewSrc(src)}
                    className="group relative aspect-2/3 w-full overflow-hidden rounded-2xl border border-white/10 bg-neutral-900 shadow-lg transition-all hover:border-white/30 cursor-zoom-in"
                  >
                    <AppImage
                      src={src}
                      alt={`${data.name} photo ${(photoPage - 1) * PHOTOS_PER_PAGE + idx + 1}`}
                      fill
                      className="object-cover brightness-[0.88] group-hover:brightness-105 group-hover:scale-105 transition-all duration-300"
                    />
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* Filmography Section */}
        {allCredits.length > 0 && (
          <section className="space-y-6 pb-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span
                  className="w-1 h-8 rounded-full shadow-[0_0_12px_var(--accent-glow)] shrink-0"
                  style={{ backgroundColor: "var(--accent-color)" }}
                />
                <h2
                  className="text-3xl md:text-4xl font-bold tracking-wide text-white"
                  style={{ fontFamily: "var(--font-bebas)" }}
                >
                  Filmography
                </h2>
              </div>

              <div className="flex self-start sm:self-auto bg-neutral-900/80 border border-white/10 rounded-xl p-1 gap-1">
                <button
                  type="button"
                  onClick={() => setCreditFilter("all")}
                  className={`flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-all ${
                    creditFilter === "all"
                      ? "bg-red-600 text-white shadow-md shadow-red-950/50"
                      : "text-neutral-400 hover:text-white"
                  }`}
                >
                  <FaLayerGroup size={12} />
                  <span>All ({allCredits.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setCreditFilter("movie")}
                  className={`flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-all ${
                    creditFilter === "movie"
                      ? "bg-red-600 text-white shadow-md shadow-red-950/50"
                      : "text-neutral-400 hover:text-white"
                  }`}
                >
                  <FaFilm size={12} />
                  <span>Movies ({movieCredits.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setCreditFilter("tv")}
                  className={`flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-all ${
                    creditFilter === "tv"
                      ? "bg-red-600 text-white shadow-md shadow-red-950/50"
                      : "text-neutral-400 hover:text-white"
                  }`}
                >
                  <FaTv size={12} />
                  <span>TV ({tvCredits.length})</span>
                </button>
              </div>
            </div>

            <MediaGrid
              items={visibleCredits}
              loading={false}
              cardSize="full"
            />
          </section>
        )}
      </div>

      <ImagePreviewModal
        src={previewSrc}
        alt={data.name}
        onClose={() => setPreviewSrc(null)}
      />
    </div>
  );
}
