"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { FAIRY_LIGHTS, ROOM_ITEMS, type RoomItem } from "@/app/data/gift-scene";
import { ItemMemoryModal } from "@/app/components/ItemMemoryModal";

interface BirthdayRoomProps {
  isRoomActive: boolean;
}

/**
 * Interactive birthday room scene with ambient fairy lights, swaying plant,
 * flickering candle flame, hoverable desk item hotspots, and a background
 * music player that keeps playing even when the memory modal is closed.
 */
export function BirthdayRoom({ isRoomActive }: BirthdayRoomProps) {
  const roomRef = useRef<HTMLElement>(null);
  const ambientCtxRef = useRef<gsap.Context | null>(null);
  const itemRefs = useRef<Record<string, HTMLImageElement | null>>({});
  const fairyRefs = useRef<Record<number, HTMLSpanElement | null>>({});
  const audioRef = useRef<HTMLAudioElement>(null);
  const [hoveredItemId, setHoveredItemId] = useState<string | null>(null);
  const [activeItem, setActiveItem] = useState<RoomItem | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasStartedMusic, setHasStartedMusic] = useState(false);

  useEffect(() => {
    ambientCtxRef.current?.revert();
    if (!isRoomActive) return;

    ambientCtxRef.current = gsap.context(() => {
      FAIRY_LIGHTS.forEach((light) => {
        const el = fairyRefs.current[light.id];
        if (!el) return;

        gsap.set(el, {
          opacity: light.baseOpacity,
          scale: 1,
        });

        const tl = gsap.timeline({
          repeat: -1,
          repeatDelay: 0.2,
          delay: light.initialDelay,
        });

        tl.to(el, {
          opacity: light.peakOpacity,
          scale: 1.2,
          duration: light.cycleDuration * 0.42,
          ease: "sine.inOut",
        });

        if (light.hasMicroFlicker) {
          tl.to(el, {
            opacity: light.lowOpacity * 0.85,
            scale: 0.92,
            duration: 0.08,
            ease: "power2.inOut",
          }).to(el, {
            opacity: light.peakOpacity * 0.95,
            scale: 1.14,
            duration: 0.1,
            ease: "power2.out",
          });
        }

        tl.to(el, {
          opacity: light.lowOpacity,
          scale: 0.88,
          duration: light.cycleDuration * 0.48,
          ease: "sine.inOut",
        }).to(el, {
          opacity: light.baseOpacity,
          scale: 1,
          duration: light.cycleDuration * 0.25,
          ease: "sine.inOut",
        });
      });

      gsap.fromTo(
        ".plant-leaves",
        { rotation: -1.3, skewX: 0.9, scaleY: 0.994 },
        {
          rotation: 1.4,
          skewX: -1.0,
          scaleY: 1.012,
          duration: 3.4,
          ease: "sine.inOut",
          yoyo: true,
          repeat: -1,
        },
      );

      const flameTl = gsap.timeline({ repeat: -1 });
      flameTl
        .to(".candle-flame", {
          scaleY: 1.07,
          scaleX: 0.95,
          rotation: 2.0,
          skewX: -1.8,
          opacity: 1,
          duration: 0.42,
          ease: "sine.inOut",
        })
        .to(".candle-flame", {
          scaleY: 0.96,
          scaleX: 1.04,
          rotation: -1.6,
          skewX: 1.5,
          opacity: 0.9,
          duration: 0.36,
          ease: "sine.inOut",
        })
        .to(".candle-flame", {
          scaleY: 1.04,
          scaleX: 0.97,
          rotation: 1.1,
          skewX: -0.9,
          opacity: 0.98,
          duration: 0.45,
          ease: "sine.inOut",
        })
        .to(".candle-flame", {
          scaleY: 1,
          scaleX: 1,
          rotation: 0,
          skewX: 0,
          opacity: 0.94,
          duration: 0.38,
          ease: "sine.inOut",
        });

      gsap.fromTo(
        ".candle-glow",
        { opacity: 0.42, scale: 0.94 },
        {
          opacity: 0.72,
          scale: 1.08,
          duration: 1.25,
          ease: "sine.inOut",
          yoyo: true,
          repeat: -1,
        },
      );
    }, roomRef);

    return () => {
      ambientCtxRef.current?.revert();
    };
  }, [isRoomActive]);

  useEffect(() => {
    const refs = itemRefs.current;
    return () => {
      Object.values(refs).forEach((el) => {
        if (el) gsap.killTweensOf(el);
      });
    };
  }, []);

  // Hentikan lagu saat komponen di-unmount
  useEffect(() => {
    const audio = audioRef.current;
    return () => {
      audio?.pause();
    };
  }, []);

  const handleItemEnter = (id: string) => {
    if (!isRoomActive) return;
    setHoveredItemId(id);

    const el = itemRefs.current[id];
    if (!el) return;

    gsap.to(el, {
      y: -6,
      scale: 1.05,
      filter: "drop-shadow(0 0 14px rgba(255, 220, 140, 0.9))",
      duration: 0.28,
      ease: "power2.out",
      overwrite: "auto",
    });
  };

  const handleItemLeave = (id: string) => {
    setHoveredItemId((prev) => (prev === id ? null : prev));

    const el = itemRefs.current[id];
    if (!el) return;

    gsap.to(el, {
      y: 0,
      scale: 1,
      filter: "drop-shadow(0 0 0px rgba(255, 220, 140, 0))",
      duration: 0.28,
      ease: "power2.out",
      overwrite: "auto",
    });
  };

  // Play / pause lagu. Dipanggil dari modal (dengan src lagu) maupun tombol mini.
  const toggleMusic = useCallback((src?: string) => {
    const audio = audioRef.current;
    if (!audio) return;

    // Ganti sumber hanya jika berbeda, supaya tidak mengulang dari awal
    if (src && audio.dataset.src !== src) {
      audio.dataset.src = src;
      audio.src = src;
    }
    if (!audio.src) return;

    if (audio.paused) {
      audio.play().catch(() => {});
    } else {
      audio.pause();
    }
  }, []);

  return (
    <>
      <section
        ref={roomRef}
        aria-hidden={!isRoomActive}
        className={`room-scene fixed inset-0 z-[48] overflow-hidden bg-[#d9b995] opacity-0 ${
          isRoomActive ? "pointer-events-auto" : "pointer-events-none"
        }`}
      >
        <div className="flex h-full w-full items-center justify-start overflow-x-auto overflow-y-hidden sm:justify-center sm:overflow-hidden">
          <div
            style={{ width: "max(100%, calc(100vh * 2688 / 1512))" }}
            className="relative aspect-video shrink-0"
          >
            <Image
              src="/assets/room/birthday-room.jpeg"
              alt="Birthday Room"
              fill
              sizes="100vw"
              loading="eager"
              className="pointer-events-none object-cover object-center"
            />

            {/* Efek Cahaya Bohlam Lampu Gantung (Fairy Lights) */}
            <div className="pointer-events-none absolute inset-0 z-[16]">
              {FAIRY_LIGHTS.map((light) => (
                <span
                  key={light.id}
                  style={{ top: light.top, left: light.left }}
                  className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
                >
                  <span
                    ref={(el) => {
                      fairyRefs.current[light.id] = el;
                    }}
                    style={{
                      opacity: light.baseOpacity,
                      background:
                        "radial-gradient(circle, rgba(255, 255, 240, 1) 0%, rgba(255, 224, 120, 0.92) 28%, rgba(255, 175, 55, 0.45) 58%, rgba(255, 150, 30, 0) 78%)",
                      boxShadow:
                        "0 0 10px 3px rgba(255, 225, 130, 0.85), 0 0 22px 8px rgba(255, 180, 60, 0.45)",
                    }}
                    className={`pointer-events-none block rounded-full will-change-[transform,opacity] ${light.sizeClass}`}
                  />
                </span>
              ))}
            </div>

            {/* Tanaman Hias (pot statis + daun bergoyang lembut) */}
            <Image
              src="/assets/room/items/Plant.svg"
              alt=""
              fill
              sizes="100vw"
              unoptimized
              loading="eager"
              style={{ clipPath: "inset(56.5% 0% 0% 0%)" }}
              className="pointer-events-none z-[9] object-contain"
            />
            <Image
              src="/assets/room/items/Plant.svg"
              alt="Tanaman hias"
              fill
              sizes="100vw"
              unoptimized
              loading="eager"
              style={{
                clipPath:
                  "polygon(0% 0%, 100% 0%, 100% 60%, 26.3% 60%, 26.3% 56.5%, 19.5% 56.5%, 19.5% 60%, 0% 60%)",
                transformOrigin: "23.0% 56.5%",
              }}
              className="plant-leaves pointer-events-none z-10 object-contain will-change-transform"
            />

            {/* Overlay 8 Item PNG Selaras Kanvas 16:9 */}
            {ROOM_ITEMS.map((item) => (
              <Image
                key={item.id}
                ref={(el) => {
                  itemRefs.current[item.id] = el;
                }}
                src={item.src}
                alt={item.label}
                fill
                sizes="100vw"
                loading="eager"
                style={{ transformOrigin: item.origin }}
                className={`pointer-events-none object-contain ${
                  hoveredItemId === item.id ? "z-[15]" : "z-10"
                }`}
              />
            ))}

            {/* Cahaya & Api Lilin Gelas */}
            <span
              style={{
                left: "80.6%",
                top: "58.9%",
                background:
                  "radial-gradient(circle, rgba(255, 240, 175, 0.85) 0%, rgba(255, 185, 75, 0.4) 45%, rgba(255, 140, 30, 0) 75%)",
              }}
              className="candle-glow pointer-events-none absolute z-[17] h-14 w-14 -translate-x-1/2 -translate-y-1/2 rounded-full mix-blend-screen blur-[2px] will-change-[transform,opacity] sm:h-16 sm:w-16"
            />
            <Image
              src="/assets/room/items/fire-on-candle.svg"
              alt="Api lilin"
              fill
              sizes="100vw"
              unoptimized
              loading="eager"
              style={{ transformOrigin: "80.6% 60.8%" }}
              className="candle-flame pointer-events-none z-[18] object-contain will-change-[transform,opacity]"
            />

            {/* Label Petunjuk Permanen: Kue & Kaset */}
            <div
              style={{ left: "69%", top: "36.5%" }}
              className="pointer-events-none absolute z-[19] flex -translate-x-1/2 -translate-y-1/2 flex-col items-center"
            >
              <span className="animate-bounce whitespace-nowrap rounded-full border border-[#fde68a]/80 bg-[#3b261d]/90 px-3 py-1 text-[11px] font-semibold tracking-wide text-[#fff8ee] shadow-lg backdrop-blur-sm sm:text-xs">
                Bukaa ini duluu ↓
              </span>
            </div>
            <div
              style={{ left: "89%", top: "78.5%" }}
              className="pointer-events-none absolute z-[19] flex -translate-x-1/2 -translate-y-1/2 flex-col items-center"
            >
              <span className="animate-bounce whitespace-nowrap rounded-full border border-[#fde68a]/80 bg-[#3b261d]/90 px-3 py-1 text-[11px] font-semibold tracking-wide text-[#fff8ee] shadow-lg backdrop-blur-sm sm:text-xs">
                Play Music ↓
              </span>
            </div>

            {/* Hit-box Interaktif untuk Masing-masing 8 Item */}
            {ROOM_ITEMS.map((item) => {
              const isHovered = hoveredItemId === item.id;
              return (
                <button
                  key={`${item.id}-hitbox`}
                  type="button"
                  disabled={!isRoomActive}
                  tabIndex={isRoomActive ? 0 : -1}
                  onMouseEnter={() => handleItemEnter(item.id)}
                  onMouseLeave={() => handleItemLeave(item.id)}
                  onFocus={() => handleItemEnter(item.id)}
                  onBlur={() => handleItemLeave(item.id)}
                  onClick={() => setActiveItem(item)}
                  style={{
                    left: `${item.hitbox.left}%`,
                    top: `${item.hitbox.top}%`,
                    width: `${item.hitbox.width}%`,
                    height: `${item.hitbox.height}%`,
                  }}
                  className="absolute z-20 cursor-pointer rounded-xl focus:outline-none"
                  aria-label={`Lihat ucapan ${item.label}`}
                >
                  <span
                    className={`pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 whitespace-nowrap rounded-full border border-[#fde68a]/80 bg-[#3b261d]/95 px-3 py-1 text-xs font-semibold tracking-wide text-[#fff8ee] shadow-lg backdrop-blur-sm transition-all duration-200 ${
                      isHovered
                        ? "translate-y-0 opacity-100"
                        : "translate-y-1 opacity-0"
                    }`}
                  >
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Audio selalu ter-render, di luar modal, supaya lagu tidak berhenti saat modal ditutup */}
      <audio
        ref={audioRef}
        loop
        preload="auto"
        onPlay={() => {
          setIsPlaying(true);
          setHasStartedMusic(true);
        }}
        onPause={() => setIsPlaying(false)}
      />

      {/* Tombol musik mini: muncul setelah lagu pernah diputar, di bawah modal */}
      {hasStartedMusic && isRoomActive && !activeItem && (
        <button
          type="button"
          onClick={() => toggleMusic()}
          aria-label={isPlaying ? "Pause lagu" : "Putar lagu"}
          className="fixed bottom-4 right-4 z-[49] flex h-11 w-11 items-center justify-center rounded-full border border-[#fde68a]/80 bg-[#3b261d]/90 text-lg text-[#fff8ee] shadow-lg backdrop-blur-sm transition-transform hover:scale-110 active:scale-95"
        >
          {isPlaying ? "⏸" : "▶"}
        </button>
      )}

      <ItemMemoryModal
        item={activeItem}
        onClose={() => setActiveItem(null)}
        isPlaying={isPlaying}
        onToggleAudio={toggleMusic}
      />
    </>
  );
}