"use client";

import { Volume2, VolumeX } from "lucide-react";

interface MusicControlProps {
  isPlaying: boolean;
  onToggle: () => void;
}

export function MusicControl({ isPlaying, onToggle }: MusicControlProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isPlaying ? "Pausar música suave" : "Reproducir música suave"}
      className="fixed right-4 bottom-4 z-50 flex cursor-pointer items-center gap-2 rounded-full border border-[#C5A059]/50 bg-[#FFFDF9]/92 px-3.5 py-2 text-xs font-medium text-[#46141E] shadow-[0_10px_28px_-8px_rgba(70,20,30,0.28)] backdrop-blur-md transition-all hover:border-[#C5A059] hover:bg-[#FFFDF9] sm:right-6 sm:bottom-6"
    >
      {isPlaying ? (
        <>
          <span className="flex h-3.5 items-end gap-[2.5px]">
            <span className="eq-bar-1 h-full w-[2px] origin-bottom rounded-full bg-[#8E3B46]" />
            <span className="eq-bar-2 h-full w-[2px] origin-bottom rounded-full bg-[#C5A059]" />
            <span className="eq-bar-3 h-full w-[2px] origin-bottom rounded-full bg-[#8E3B46]" />
          </span>
          <span className="hidden tracking-[0.14em] uppercase sm:inline">
            Música
          </span>
          <Volume2 className="h-3.5 w-3.5 text-[#8E3B46] sm:hidden" />
        </>
      ) : (
        <>
          <VolumeX className="h-3.5 w-3.5 text-[#8C7A75]" />
          <span className="hidden tracking-[0.14em] text-[#8C7A75] uppercase sm:inline">
            Silencio
          </span>
        </>
      )}
    </button>
  );
}
