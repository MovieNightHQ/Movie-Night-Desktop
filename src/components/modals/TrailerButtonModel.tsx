import { useState } from "react";
import { FaCirclePlay } from "react-icons/fa6";
import { GrClose } from "react-icons/gr";
import { youtubeEmbedUrl } from "@/constant/main";

export default function TrailerButtonModel({
  trailerKey,
}: {
  trailerKey?: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  if (!trailerKey) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="inline-flex items-center gap-2 px-6 py-3 bg-red-600 hover:bg-red-700 text-white text-sm md:text-base font-semibold rounded-lg transition-colors cursor-pointer"
      >
        <FaCirclePlay size={18} />
        Trailer
      </button>

      {isOpen && (
        <div className="fixed inset-0 bg-black/80 flex justify-center items-center z-50">
          <div className="relative w-11/12 md:w-3/4 lg:w-3/5 bg-black rounded-xl">
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close trailer"
              className="absolute -top-10 right-0 text-white text-2xl hover:text-red-600 z-50"
            >
              <GrClose />
            </button>

            <div className="aspect-video w-full">
              <iframe
                src={`${youtubeEmbedUrl}${trailerKey}`}
                title="Trailer"
                allowFullScreen
                className="w-full h-full rounded-xl"
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
