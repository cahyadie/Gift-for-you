"use client";

import { useEffect } from "react";
import { type RoomItem } from "@/app/data/gift-scene";

interface ItemMemoryModalProps {
  item: RoomItem | null;
  onClose: () => void;
}

/**
 * Birthday memory modal displayed when an interactive desk item is clicked.
 */
export function ItemMemoryModal({ item, onClose }: ItemMemoryModalProps) {
  useEffect(() => {
    if (!item) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [item, onClose]);

  if (!item) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="item-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/55 p-4 backdrop-blur-[2px]"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md rounded-2xl border border-[#e7d6be] bg-[#fdf8f0] p-6 text-[#3b261d] shadow-2xl sm:p-7"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup modal"
          className="absolute right-4 top-4 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[#f0e3d0] text-base font-semibold text-[#5a3b2e] transition-colors hover:bg-[#e5d0b3] hover:text-[#3b261d]"
        >
          &#10005;
        </button>

        <p className="pr-8 text-xs font-semibold uppercase tracking-wider text-[#b45309]">
          {item.subtitle}
        </p>
        <h2
          id="item-modal-title"
          className="mt-1.5 text-xl font-bold leading-snug text-[#3b261d] sm:text-2xl"
        >
          {item.title}
        </h2>

        <p className="mt-4 text-sm leading-relaxed text-[#5c4033] sm:text-base">
          {item.message}
        </p>

        <div className="mt-6 flex items-center justify-between border-t border-[#efe2cf] pt-4">
          <span className="text-xs font-medium text-[#8a6a58]">
            {item.label}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-full bg-[#9f1239] px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#be123c]"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
