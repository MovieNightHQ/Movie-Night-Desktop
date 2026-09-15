"use client";

import React, { useState } from "react";
import Image from "next/image";
import { FaTools, FaRedo, FaExclamationTriangle } from "react-icons/fa";
import { MdOutlineMedicalServices } from "react-icons/md";

interface MaintenanceScreenProps {
  message?: string;
  onRetry?: () => Promise<void> | void;
}

export default function MaintenanceScreen({
  message = "Movie Night Desktop is currently undergoing scheduled maintenance. Please check back later.",
  onRetry,
}: MaintenanceScreenProps) {
  const [checking, setChecking] = useState(false);

  const handleRetry = async () => {
    if (checking || !onRetry) return;
    setChecking(true);
    try {
      await onRetry();
    } finally {
      setTimeout(() => setChecking(false), 600);
    }
  };

  return (
    <div className="fixed inset-0 z-[99999] bg-black text-white flex flex-col items-center justify-center p-6 selection:bg-red-600 selection:text-white font-sans overflow-hidden">
      {/* Background Image with Overlay */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <Image
          src="/install_page_background.png"
          alt="Maintenance Background"
          fill
          className="object-cover object-center opacity-40 filter brightness-75 grayscale contrast-125"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/90 via-black/80 to-black/95 z-10" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-red-600/15 rounded-full blur-[140px] z-10" />
      </div>

      {/* Main Glassmorphism Content Card */}
      <div className="relative z-20 max-w-lg w-full bg-neutral-900/90 border border-neutral-800 rounded-3xl p-8 md:p-10 text-center shadow-2xl backdrop-blur-2xl flex flex-col items-center">
        {/* Animated Badge Icon */}
        <div className="relative mb-6">
          <div className="w-20 h-20 rounded-2xl bg-red-600/20 border border-red-700/50 flex items-center justify-center text-red-500 shadow-xl shadow-red-950/60 animate-pulse">
            <FaTools size={36} />
          </div>
          <div className="absolute -top-2 -right-2 bg-amber-500 text-black p-1.5 rounded-full shadow-md">
            <FaExclamationTriangle size={14} />
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest bg-red-950/70 border border-red-800/60 text-red-400 mb-4">
          <MdOutlineMedicalServices size={14} />
          System Maintenance Active
        </span>

        <h1 className="text-4xl md:text-5xl font-extrabold font-bebas tracking-wide text-white mb-3 leading-none">
          We&apos;ll Be Right Back
        </h1>

        <div className="w-12 h-1 bg-red-600 rounded-full mb-6" />

        <p className="text-gray-300 text-sm md:text-base leading-relaxed font-light mb-8 bg-black/40 border border-neutral-800/80 p-4 rounded-xl">
          {message}
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 w-full justify-center">
          <button
            onClick={handleRetry}
            disabled={checking}
            className="w-full py-3.5 px-6 rounded-xl font-bold text-sm bg-gradient-to-r from-red-600 via-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white transition-all transform hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-red-950/70 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <FaRedo className={`text-white ${checking ? "animate-spin" : ""}`} size={14} />
            {checking ? "Checking Connection..." : "Check Status Again"}
          </button>
        </div>

        {/* Desktop Helper Note */}
        <p className="text-xs text-gray-500 mt-6 font-mono">
          Movie Night Desktop • Windows Edition
        </p>
      </div>
    </div>
  );
}
