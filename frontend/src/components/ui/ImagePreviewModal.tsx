import { useEffect } from "react";
import { createPortal } from "react-dom";
import { FaXmark } from "react-icons/fa6";
import AppImage from "@/components/ui/AppImage";

interface ImagePreviewModalProps {
  src: string | null;
  alt?: string;
  onClose: () => void;
  aspectClassName?: string;
}

export default function ImagePreviewModal({
  src,
  alt = "Image preview",
  onClose,
  aspectClassName = "aspect-2/3 max-w-md",
}: ImagePreviewModalProps) {
  useEffect(() => {
    if (!src) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [src, onClose]);

  if (!src) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      onClick={onClose}
      className="fixed inset-0 z-[9995] flex items-center justify-center bg-black/85 p-4 backdrop-blur-md animate-in fade-in duration-150"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close preview"
        className="absolute right-5 top-5 z-20 rounded-full border border-white/15 bg-black/60 p-2.5 text-white backdrop-blur-md transition-colors hover:bg-white/20"
      >
        <FaXmark size={18} />
      </button>

      <div
        onClick={(e) => e.stopPropagation()}
        className={`relative w-full overflow-hidden rounded-3xl border border-white/15 bg-neutral-950 shadow-2xl ${aspectClassName}`}
      >
        <AppImage src={src} alt={alt} fill className="object-cover" />
      </div>
    </div>,
    document.body,
  );
}
