"use client";
import React from "react";
import { useRouter } from "next/navigation";
import { FaArrowLeft } from "react-icons/fa6";

export default function BackButton({ label = "Back" }: { label?: string }) {
  const router = useRouter();

  return (
    <button
      onClick={() => router.back()}
      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-neutral-900/80 hover:bg-red-600/90 text-neutral-300 hover:text-white border border-neutral-800 hover:border-red-600/50 transition-all duration-300 font-bold text-xs uppercase tracking-wider shadow-md backdrop-blur-md active:scale-95 group"
    >
      <FaArrowLeft className="group-hover:-translate-x-1 transition-transform" />
      <span>{label}</span>
    </button>
  );
}
