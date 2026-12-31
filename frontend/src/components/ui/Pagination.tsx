import { FaChevronLeft, FaChevronRight } from "react-icons/fa6";

interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (nextPage: number) => void;
  className?: string;
}

export default function Pagination({
  page,
  totalPages,
  onPageChange,
  className = "",
}: PaginationProps) {
  if (totalPages <= 1) return null;

  return (
    <div className={`flex items-center justify-center gap-4 ${className}`.trim()}>
      <button
        type="button"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
        className="group flex items-center gap-2 px-5 py-3 bg-neutral-900/60 border border-neutral-800 rounded-xl hover:bg-red-600 hover:border-red-600 transition-all disabled:opacity-20 disabled:hover:bg-neutral-900/60 disabled:cursor-not-allowed text-xs font-bold uppercase tracking-wider"
      >
        <FaChevronLeft className="group-hover:-translate-x-0.5 transition-transform" />
        <span>Prev</span>
      </button>

      <div className="flex items-center gap-2 px-5 py-3 bg-neutral-900/40 rounded-xl border border-white/5">
        <span className="text-red-500 font-black text-sm">{page}</span>
        <span className="text-neutral-600 font-bold">/</span>
        <span className="text-neutral-400 font-bold text-xs">{totalPages}</span>
      </div>

      <button
        type="button"
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
        className="group flex items-center gap-2 px-5 py-3 bg-neutral-900/60 border border-neutral-800 rounded-xl hover:bg-red-600 hover:border-red-600 transition-all disabled:opacity-20 disabled:hover:bg-neutral-900/60 disabled:cursor-not-allowed text-xs font-bold uppercase tracking-wider"
      >
        <span>Next</span>
        <FaChevronRight className="group-hover:translate-x-0.5 transition-transform" />
      </button>
    </div>
  );
}
