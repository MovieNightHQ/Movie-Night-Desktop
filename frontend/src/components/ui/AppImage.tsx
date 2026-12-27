import { useEffect, useState, type ImgHTMLAttributes } from "react";

export interface AppImageProps
  extends Omit<ImgHTMLAttributes<HTMLImageElement>, "src"> {
  src: string;
  alt: string;
  fill?: boolean;
  priority?: boolean;
  fallbackSrc?: string;
}

/**
 * Reusable image wrapper replacing next/image with fill, priority, and fallback support.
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
  const [imgSrc, setImgSrc] = useState(src);

  useEffect(() => {
    setImgSrc(src);
  }, [src]);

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
