import { useState } from "react";
import { FaRegCommentDots } from "react-icons/fa";
import ReviewsCard from "@/components/cards/ReviewCard";
import { useReviews } from "@/hooks/useReviews";

type Props = {
  id: string;
  type: "tv" | "movie";
};

export default function ReviewsModal({ id, type }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const { reviews, isLoading } = useReviews(id, type, isOpen);

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label="Open reviews"
        title="Reviews"
        className="w-9 h-9 flex justify-center items-center rounded-lg text-neutral-200 hover:bg-white/10 hover:text-white transition-all cursor-pointer"
      >
        <FaRegCommentDots size={18} />
      </button>

      {isOpen && (
        <ReviewsCard
          data={reviews}
          isLoading={isLoading}
          onClose={() => setIsOpen(false)}
        />
      )}
    </>
  );
}
