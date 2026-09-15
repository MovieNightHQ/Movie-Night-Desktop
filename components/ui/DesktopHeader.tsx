"use client";
import React from "react";
import { LuSearch } from "react-icons/lu";

export default function DesktopHeader({
  collapsed,
  onExpand,
  onOpenQuickSearch,
}: {
  collapsed?: boolean;
  onExpand?: () => void;
  onOpenQuickSearch?: () => void;
}) {
  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (collapsed && onExpand) {
      onExpand();
    }
    if (onOpenQuickSearch) {
      onOpenQuickSearch();
    }
  };

  if (collapsed) {
    return (
      <button
        type="button"
        title="Quick Search (Ctrl + K)"
        aria-label="Search"
        onClick={handleClick}
        className="mx-auto flex h-9 w-9 items-center justify-center rounded-xl text-neutral-400 hover:bg-white/5 hover:text-white transition-colors"
      >
        <LuSearch size={16} strokeWidth={1.75} />
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className="relative flex w-full items-center bg-white/[0.04] border border-white/8 hover:border-white/20 rounded-xl pl-8 pr-2 py-2 text-xs text-neutral-400 hover:text-neutral-200 transition-colors text-left group"
    >
      <LuSearch
        size={14}
        strokeWidth={1.75}
        className="absolute left-2.5 text-neutral-500 group-hover:text-neutral-300 pointer-events-none transition-colors"
      />
      <span className="flex-1 truncate">Quick Search...</span>
      <kbd className="hidden sm:inline-block text-[9px] font-extrabold uppercase tracking-widest text-neutral-500 bg-neutral-900 border border-neutral-800 px-1.5 py-0.5 rounded">
        Ctrl K
      </kbd>
    </button>
  );
}
