import { useEffect, useState, type ImgHTMLAttributes } from "react";
import {
  usePreferencesStore,
  type ImageQuality,
} from "@/store/usePreferencesStore";

export interface AppImageProps
  extends Omit<ImgHTMLAttributes<HTMLImageElement>, "src"> {
  src: string;
  alt: string;
  fill?: boolean;
  priority?: boolean;
  fallbackSrc?: string;
}

const QUALITY_MAP: Record<Exclude<ImageQuality, "high">, Record<string, string>> = {
  medium: {
    original: "w1280",
    w1280: "w780",
    w780: "w500",
    w500: "w342",
    h632: "w342",
  },
  low: {
    original: "w780",
    w1280: "w500",
    w780: "w342",
    w500: "w185",
    h632: "w185",
    w342: "w185",
  },
};

function resolveQualityUrl(url: string, quality: ImageQuality): string {
  if (!url || quality === "high") return url;
  const match = url.match(
    /^(https:\/\/image\.tmdb\.org\/t\/p\/)(original|w\d+|h\d+)(\/.*)$/,
  );
  if (!match) return url;
  const [, prefix, size, suffix] = match;
  const mappedSize = QUALITY_MAP[quality][size] ?? size;
  return `${prefix}${mappedSize}${suffix}`;
}

/**
 * Reusable image wrapper with fill, priority, fallback, lazy loading, and TMDB quality scaling.
 */
export default function AppImage({
  src,
  alt,
  fill = false,
  priority = false,
  fallbackSrc,
  className = "",
  onError,
  loading,
  ...rest
}: AppImageProps) {
  const imageQuality = usePreferencesStore((state) => state.imageQuality);
  const resolvedSrc = resolveQualityUrl(src, imageQuality);
  const [imgSrc, setImgSrc] = useState(resolvedSrc);

  useEffect(() => {
    setImgSrc(resolvedSrc);
  }, [resolvedSrc]);

  const handleError: ImgHTMLAttributes<HTMLImageElement>["onError"] = (e) => {
    if (fallbackSrc && imgSrc !== fallbackSrc) {
      setImgSrc(fallbackSrc);
    }
    onError?.(e);
  };

  const fillClasses = fill ? "absolute inset-0 h-full w-full" : "";

  return (
    <img
      src={imgSrc}
      alt={alt}
      loading={priority ? "eager" : loading ?? "lazy"}
      decoding={priority ? "sync" : "async"}
      onError={handleError}
      className={`${fillClasses} ${className}`.trim()}
      {...rest}
    />
  );
}
