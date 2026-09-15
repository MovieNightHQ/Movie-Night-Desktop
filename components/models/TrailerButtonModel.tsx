"use client";
import { useState } from "react";
import { GrClose } from "react-icons/gr";
import { FaCirclePlay } from "react-icons/fa6";
import { youtubeEmbedUrl } from "@/constant/main";

type Props = {
  url: string;
  onClose: () => void;
};

export default function TrailerButtonModel({ trailerKey }: { trailerKey?: string }) {
  const [isOpen, setIsOpen] = useState(false);
  if (!trailerKey) return null;

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="inline-flex items-center gap-2 px-6 py-3 bg-red-600 hover:bg-red-700 text-white text-sm md:text-base font-semibold rounded-lg transition-colors cursor-pointer"
      >
        <FaCirclePlay size={18} />
        Trailer
      </button>

      {isOpen && <TrailerModal url={trailerKey} onClose={() => setIsOpen(false)} />}
    </>
  );
}

function TrailerModal({ url, onClose }: Props) {
  return (
    <div className="fixed inset-0 bg-black/80 flex justify-center items-center z-50">
      {/* Container */}
      <div className="relative w-11/12 md:w-3/4 lg:w-3/5 bg-black rounded-xl">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute -top-10 right-0 text-white text-2xl hover:text-red-600 z-50"
        >
          <GrClose />
        </button>

        {/* Video */}
        <div className="aspect-video w-full">
          <iframe
            src={`${youtubeEmbedUrl}${url}`}
            title="Trailer"
            allowFullScreen
            className="w-full h-full"
          />
        </div>
      </div>
    </div>
  );
}
