import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { FaCirclePlay, FaXmark } from "react-icons/fa6";
import { youtubeEmbedUrl } from "@/constant/main";

interface TrailerModalProps {
  trailerKey: string | null | undefined;
  title?: string;
  onClose: () => void;
}

export function TrailerModal({
  trailerKey,
  title = "Trailer",
  onClose,
}: TrailerModalProps) {
  useEffect(() => {
    if (!trailerKey) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [trailerKey, onClose]);

  if (!trailerKey) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      onClick={onClose}
      className="fixed inset-0 z-[9995] bg-black/85 backdrop-blur-md flex justify-center items-center p-4 animate-in fade-in duration-150"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-4xl rounded-3xl border border-white/15 bg-neutral-950 p-2 shadow-2xl"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close trailer"
          className="absolute -top-11 right-0 rounded-full border border-white/15 bg-black/60 p-2 text-white hover:bg-white/20 transition-colors cursor-pointer"
        >
          <FaXmark size={16} />
        </button>

        <div className="aspect-video w-full overflow-hidden rounded-2xl">
          <iframe
            src={`${youtubeEmbedUrl}${trailerKey}?autoplay=1`}
            title={title}
            allowFullScreen
            className="w-full h-full"
          />
        </div>
      </div>
    </div>,
    document.body,
  );
}

export default function TrailerButtonModel({
  trailerKey,
  title = "Trailer",
}: {
  trailerKey?: string;
  title?: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  if (!trailerKey) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="inline-flex h-11 items-center gap-2 px-6 text-white text-sm font-semibold rounded-xl transition-all hover:opacity-90 cursor-pointer shadow-lg"
        style={{
          backgroundColor: "var(--accent-color)",
          boxShadow: "0 4px 16px var(--accent-glow)",
        }}
      >
        <FaCirclePlay size={17} />
        Trailer
      </button>

      <TrailerModal
        trailerKey={isOpen ? trailerKey : null}
        title={title}
        onClose={() => setIsOpen(false)}
      />
    </>
  );
}
