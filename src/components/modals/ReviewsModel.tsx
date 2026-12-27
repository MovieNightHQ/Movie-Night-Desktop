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
        className="flex justify-center items-center"
      >
        <FaRegCommentDots
          size={30}
          className="hover:scale-125 transition-all duration-100 cursor-pointer"
        />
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
