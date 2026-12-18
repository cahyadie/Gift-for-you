"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { type RoomItem } from "@/app/data/gift-scene";

interface ItemMemoryModalProps {
  item: RoomItem | null;
  onClose: () => void;
}

interface SketchBookViewerProps {
  label: string;
  images: string[];
  onClose: () => void;
}

/**
 * Single-page sketch viewer with a 3D notebook page-flip transition.
 */
function SketchBookViewer({ label, images, onClose }: SketchBookViewerProps) {
  const [pageIndex, setPageIndex] = useState(0);
  const [outgoingIndex, setOutgoingIndex] = useState<number | null>(null);
  const [isFlipping, setIsFlipping] = useState(false);
  const flipSheetRef = useRef<HTMLDivElement>(null);
  const underSheetRef = useRef<HTMLDivElement>(null);
  const flipCtxRef = useRef<gsap.Context | null>(null);

  useEffect(() => {
    return () => {
      flipCtxRef.current?.revert();
    };
  }, []);

  const handleChangePage = (nextIndex: number) => {
    if (
      isFlipping ||
      nextIndex === pageIndex ||
      nextIndex < 0 ||
      nextIndex >= images.length
    ) {
      return;
    }

    const isForward = nextIndex > pageIndex;
    setIsFlipping(true);

    if (isForward) {
      setOutgoingIndex(pageIndex);
      setPageIndex(nextIndex);

      requestAnimationFrame(() => {
        flipCtxRef.current?.revert();
        flipCtxRef.current = gsap.context(() => {
          if (underSheetRef.current) {
            gsap.fromTo(
              underSheetRef.current,
              { scale: 0.96, filter: "brightness(0.9)" },
              {
                scale: 1,
                filter: "brightness(1)",
                duration: 0.65,
                ease: "power2.out",
              },
            );
          }

          if (flipSheetRef.current) {
            gsap.fromTo(
              flipSheetRef.current,
              {
                rotateY: 0,
                opacity: 1,
                filter: "brightness(1)",
                transformPerspective: 1400,
                transformOrigin: "0% 50%",
              },
              {
                rotateY: -120,
                opacity: 0,
                filter: "brightness(0.82)",
                duration: 0.68,
                ease: "power2.inOut",
                onComplete: () => {
                  setOutgoingIndex(null);
                  setIsFlipping(false);
                },
              },
            );
          }
        });
      });
    } else {
      setOutgoingIndex(pageIndex);
      setPageIndex(nextIndex);

      requestAnimationFrame(() => {
        flipCtxRef.current?.revert();
        flipCtxRef.current = gsap.context(() => {
          if (flipSheetRef.current) {
            gsap.fromTo(
              flipSheetRef.current,
              {
                rotateY: -110,
                opacity: 0,
                filter: "brightness(0.84)",
                transformPerspective: 1400,
                transformOrigin: "0% 50%",
              },
              {
                rotateY: 0,
                opacity: 1,
                filter: "brightness(1)",
                duration: 0.68,
                ease: "power2.inOut",
                onComplete: () => {
                  setOutgoingIndex(null);
                  setIsFlipping(false);
                },
              },
            );
          }
        });
      });
    }
  };

  const hasPrev = pageIndex > 0;
  const hasNext = pageIndex < images.length - 1;
  const isReturningBack =
    isFlipping && outgoingIndex !== null && pageIndex < outgoingIndex;

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="relative flex w-full max-w-[360px] flex-col items-center sm:max-w-[400px]"
    >
      <h2 id="item-modal-title" className="sr-only">
        {label}
      </h2>

      <button
        type="button"
        onClick={onClose}
        aria-label="Tutup modal"
        className="absolute -right-2 -top-2 z-30 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[#fdf8f0] text-base font-bold text-[#3b261d] shadow-lg transition-colors hover:bg-[#e5d0b3]"
      >
        &#10005;
      </button>

      <div
        className="relative aspect-[1523/2443] max-h-[74vh] w-full"
        style={{ perspective: "1400px" }}
      >
        <div
          ref={underSheetRef}
          className="absolute inset-0 z-10 drop-shadow-2xl"
        >
          <Image
            src={
              isReturningBack && outgoingIndex !== null
                ? images[outgoingIndex]
                : images[pageIndex]
            }
            alt={`${label} ${
              (isReturningBack && outgoingIndex !== null
                ? outgoingIndex
                : pageIndex) + 1
            }`}
            fill
            sizes="(max-width: 640px) 90vw, 400px"
            className="object-contain"
          />
        </div>

        {isFlipping && outgoingIndex !== null && (
          <div
            ref={flipSheetRef}
            className="pointer-events-none absolute inset-0 z-20 drop-shadow-2xl [transform-style:preserve-3d]"
          >
            <Image
              src={isReturningBack ? images[pageIndex] : images[outgoingIndex]}
              alt={`${label} ${
                (isReturningBack ? pageIndex : outgoingIndex) + 1
              }`}
              fill
              sizes="(max-width: 640px) 90vw, 400px"
              className="object-contain"
            />
          </div>
        )}
      </div>

      <div className="mt-4 flex items-center gap-3">
        <button
          type="button"
          onClick={() => handleChangePage(pageIndex - 1)}
          disabled={!hasPrev || isFlipping}
          className="cursor-pointer rounded-full border border-[#e7d6be]/80 bg-[#fdf8f0]/95 px-4 py-1.5 text-xs font-semibold text-[#3b261d] shadow-md transition-all hover:bg-[#f0e3d0] disabled:cursor-not-allowed disabled:opacity-40"
        >
          &larr; Prev
        </button>

        <span className="rounded-full bg-[#3b261d]/75 px-3 py-1 text-xs font-semibold tracking-wider text-[#fdf8f0] backdrop-blur-sm">
          {pageIndex + 1} / {images.length}
        </span>

        <button
          type="button"
          onClick={() => handleChangePage(pageIndex + 1)}
          disabled={!hasNext || isFlipping}
          className="cursor-pointer rounded-full bg-[#9f1239] px-4 py-1.5 text-xs font-semibold text-white shadow-md transition-all hover:bg-[#be123c] disabled:cursor-not-allowed disabled:opacity-40"
        >
          Next &rarr;
        </button>
      </div>
    </div>
  );
}

/**
 * Media modal that plays the video and its embedded audio automatically when opened.
 */
function MediaMemoryModal({
  item,
  onClose,
}: {
  item: RoomItem;
  onClose: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    video.currentTime = 0;
    video.muted = false;
    video.volume = 1;
    video.play().catch(() => {});

    return () => {
      video.pause();
      video.currentTime = 0;
    };
  }, [item.id, item.video]);

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="relative w-full max-w-md rounded-2xl border border-[#e7d6be] bg-[#fdf8f0] p-5 text-[#3b261d] shadow-2xl sm:p-6"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Tutup modal"
        className="absolute right-3 top-3 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[#f0e3d0] text-base font-semibold text-[#5a3b2e] transition-colors hover:bg-[#e5d0b3] hover:text-[#3b261d]"
      >
        &#10005;
      </button>

      <p className="pr-8 text-xs font-semibold uppercase tracking-wider text-[#b45309]">
        {item.subtitle}
      </p>
      <h2
        id="item-modal-title"
        className="mt-1 text-xl font-bold leading-snug text-[#3b261d] sm:text-2xl"
      >
        {item.title}
      </h2>

      {item.video && (
        <div className="mt-4 overflow-hidden rounded-xl border border-[#efe2cf] bg-white">
          <video
            ref={videoRef}
            src={item.video}
            controls
            autoPlay
            playsInline
            loop
            className="block max-h-[55vh] w-full object-cover"
          />
        </div>
      )}

      {item.message && (
        <p className="mt-3 text-sm leading-relaxed text-[#5c4033] sm:text-base">
          {item.message}
        </p>
      )}

      <div className="mt-5 flex items-center justify-between border-t border-[#efe2cf] pt-4">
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
  );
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

  const hasImages = Boolean(item.images?.length);
  const hasMedia = Boolean(item.video);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="item-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4 backdrop-blur-[3px]"
    >
      {hasImages ? (
        <SketchBookViewer
          key={item.id}
          label={item.label}
          images={item.images!}
          onClose={onClose}
        />
      ) : hasMedia ? (
        <MediaMemoryModal key={item.id} item={item} onClose={onClose} />
      ) : (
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
      )}
    </div>
  );
}

