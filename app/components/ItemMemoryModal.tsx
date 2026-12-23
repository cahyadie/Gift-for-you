"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { type RoomItem } from "@/app/data/gift-scene";

interface ItemMemoryModalProps {
  item: RoomItem | null;
  onClose: () => void;
  isPlaying?: boolean;
  onToggleAudio?: (src: string) => void;
}

interface AudioControlProps {
  audio?: string;
  isPlaying: boolean;
  onToggleAudio?: (src: string) => void;
}

/**
 * Play / pause button for the background song. The <audio> element itself
 * lives in BirthdayRoom, so the song keeps playing after the modal closes.
 */
function AudioButton({ audio, isPlaying, onToggleAudio }: AudioControlProps) {
  if (!audio || !onToggleAudio) return null;

  return (
    <button
      type="button"
      onClick={() => onToggleAudio(audio)}
      className="cursor-pointer rounded-full bg-[#9f1239] px-5 py-2 text-xs font-semibold text-white shadow-md transition-all hover:bg-[#be123c] active:scale-95"
    >
      {isPlaying ? "⏸ Pause lagu" : "▶ Putar lagu"}
    </button>
  );
}

interface CassetteViewerProps {
  label: string;
  image: string;
  audio: string;
  isPlaying: boolean;
  onToggleAudio?: (src: string) => void;
  onClose: () => void;
}

/**
 * Cassette viewer: the whole cassette image is one play/pause button.
 * A bouncing arrow below points up at it until the song starts.
 */
function CassetteViewer({
  label,
  image,
  audio,
  isPlaying,
  onToggleAudio,
  onClose,
}: CassetteViewerProps) {
  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="relative flex w-full max-w-[420px] flex-col items-center sm:max-w-[480px]"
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

      {/* Seluruh kaset adalah satu tombol play/pause */}
      <button
        type="button"
        onClick={() => onToggleAudio?.(audio)}
        aria-label={isPlaying ? "Pause lagu" : "Putar lagu"}
        className="relative block w-full cursor-pointer transition-transform duration-200 hover:scale-[1.03] focus:outline-none active:scale-[0.98]"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={image}
          alt={label}
          draggable={false}
          className="block h-auto w-full select-none drop-shadow-2xl"
        />

        {/* Penanda saat lagu sedang diputar */}
        {isPlaying && (
          <span className="absolute bottom-[6%] right-[6%] flex h-9 w-9 items-center justify-center gap-[3px] rounded-full bg-[#9f1239] shadow-lg">
            <span className="h-3.5 w-1 rounded-sm bg-white" />
            <span className="h-3.5 w-1 rounded-sm bg-white" />
          </span>
        )}
      </button>

      {/* Panah menunjuk ke kaset, hilang setelah lagu diputar */}
      {!isPlaying && (
        <div className="pointer-events-none mt-2 flex animate-bounce flex-col items-center">
          <span className="text-3xl leading-none text-[#fde68a] drop-shadow-[0_2px_4px_rgba(0,0,0,0.7)]">
            ↑
          </span>
          <span className="mt-1 whitespace-nowrap rounded-full bg-[#3b261d]/90 px-3 py-1 text-xs font-semibold text-[#fff8ee] shadow-lg">
            Klik kaset untuk play
          </span>
        </div>
      )}
    </div>
  );
}

const DISC_RING = "/assets/memories/casset/ring.png";
const DISC_SPOTIFY = "/assets/memories/casset/spotify.png";

interface TrimmedImage {
  url: string;
  ratio: number; // lebar / tinggi setelah dipotong
}

const trimmedImageCache = new Map<string, TrimmedImage>();

/**
 * Memuat gambar PNG lalu memotong area transparan di sekelilingnya.
 * Dengan begitu pusat gambar = pusat objek, jadi rotasi selalu pas
 * dan ukuran bisa diatur bebas tanpa tergantung ukuran export Figma.
 */
function useTrimmedImage(src: string): TrimmedImage | null {
  const [result, setResult] = useState<TrimmedImage | null>(
    () => trimmedImageCache.get(src) ?? null,
  );

  useEffect(() => {
    const cached = trimmedImageCache.get(src);
    if (cached) {
      setResult(cached);
      return;
    }

    let cancelled = false;
    const img = new window.Image();

    const fallback = () => {
      if (cancelled) return;
      const w = img.naturalWidth || 1;
      const h = img.naturalHeight || 1;
      const value = { url: src, ratio: w / h };
      trimmedImageCache.set(src, value);
      setResult(value);
    };

    img.onload = () => {
      try {
        const w = img.naturalWidth;
        const h = img.naturalHeight;
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) return fallback();

        ctx.drawImage(img, 0, 0);
        const { data } = ctx.getImageData(0, 0, w, h);

        let minX = w;
        let minY = h;
        let maxX = -1;
        let maxY = -1;

        for (let y = 0; y < h; y++) {
          for (let x = 0; x < w; x++) {
            if (data[(y * w + x) * 4 + 3] > 16) {
              if (x < minX) minX = x;
              if (x > maxX) maxX = x;
              if (y < minY) minY = y;
              if (y > maxY) maxY = y;
            }
          }
        }

        if (maxX < minX || maxY < minY) return fallback();

        const cw = maxX - minX + 1;
        const ch = maxY - minY + 1;
        const out = document.createElement("canvas");
        out.width = cw;
        out.height = ch;
        const outCtx = out.getContext("2d");
        if (!outCtx) return fallback();

        outCtx.drawImage(canvas, minX, minY, cw, ch, 0, 0, cw, ch);
        if (cancelled) return;
        const value = { url: out.toDataURL("image/png"), ratio: cw / ch };
        trimmedImageCache.set(src, value);
        setResult(value);
      } catch {
        fallback();
      }
    };

    img.onerror = fallback;
    img.src = src;

    return () => {
      cancelled = true;
    };
  }, [src]);

  return result;
}

/**
 * Spinning disc (ring.png) with the Spotify code below it and a scan hint.
 * Clicking the disc toggles the song.
 */
function CassetteDisc({
  label,
  audio,
  isPlaying,
  onToggleAudio,
  onClose,
}: {
  label: string;
  audio?: string;
  isPlaying: boolean;
  onToggleAudio?: (src: string) => void;
  onClose: () => void;
}) {
  const ring = useTrimmedImage(DISC_RING);
  const spotify = useTrimmedImage(DISC_SPOTIFY);
  const discRef = useRef<HTMLImageElement>(null);
  const spotifyRef = useRef<HTMLDivElement>(null);
  const ready = Boolean(ring && spotify);

  useEffect(() => {
    if (!ready) return;

    const ctx = gsap.context(() => {
      // Pusat putar = tengah gambar yang sudah dipotong (pas di tengah lingkaran)
      gsap.set(discRef.current, {
        transformOrigin: "50% 50%",
        force3D: true,
      });

      // Muncul
      gsap.from(discRef.current, {
        opacity: 0,
        duration: 0.6,
        ease: "power2.out",
      });
      gsap.from(spotifyRef.current, {
        y: 16,
        opacity: 0,
        duration: 0.6,
        ease: "power2.out",
        delay: 0.3,
      });

      // Putaran halus, kecepatan konstan tanpa jeda
      gsap.to(discRef.current, {
        rotation: "+=360",
        duration: 24,
        ease: "none",
        repeat: -1,
      });

      // Spotify bergerak sedikit saja
      gsap.to(spotifyRef.current, {
        y: -3,
        duration: 2,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
        delay: 0.9,
      });
    });

    return () => ctx.revert();
  }, [ready]);

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="relative flex flex-col items-center"
    >
      <h2 id="item-modal-title" className="sr-only">
        {label}
      </h2>

      <button
        type="button"
        onClick={onClose}
        aria-label="Tutup modal"
        className="absolute -right-2 -top-2 z-[100] flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[#fdf8f0] text-base font-bold text-[#3b261d] shadow-lg transition-colors hover:bg-[#e5d0b3]"
      >
        &#10005;
      </button>

      {ready && ring && spotify && (
        <>
          {/* Cakram: klik untuk play / pause lagu */}
          <button
            type="button"
            onClick={() => audio && onToggleAudio?.(audio)}
            aria-label={isPlaying ? "Pause lagu" : "Putar lagu"}
            style={{
              aspectRatio: `${ring.ratio}`,
              width: `min(80vw, 340px, calc(48vh * ${ring.ratio}))`,
            }}
            className="relative block cursor-pointer focus:outline-none"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              ref={discRef}
              src={ring.url}
              alt={label}
              draggable={false}
              className="absolute inset-0 h-full w-full select-none object-contain will-change-transform"
            />
          </button>

          {/* Spotify code, kecil, di bawah cakram */}
          <div
            ref={spotifyRef}
            style={{
              aspectRatio: `${spotify.ratio}`,
              width: "min(52vw, 170px)",
            }}
            className="pointer-events-none relative mt-4 will-change-transform"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={spotify.url}
              alt="Spotify code"
              draggable={false}
              className="absolute inset-0 h-full w-full select-none object-contain"
            />
          </div>

          {/* Teks instruksi */}
          <p className="mt-3 max-w-[300px] text-center text-xs font-semibold leading-snug text-[#fff8ee] drop-shadow-[0_2px_4px_rgba(0,0,0,0.6)] sm:text-sm">
            Scan Barcode Spotify lewat Aplikasi Spotify
          </p>

          {audio && (
            <span className="mt-2 rounded-full bg-[#3b261d]/90 px-3 py-1 text-[11px] font-semibold text-[#fff8ee] shadow-lg">
              {isPlaying
                ? "⏸ Klik cakram untuk pause"
                : "▶ Klik cakram untuk play"}
            </span>
          )}
        </>
      )}
    </div>
  );
}

// Ukuran frame asli di Figma (semua PNG di-export seukuran ini)
const FRAME_W = 735;
const FRAME_H = 903;

// Area yang ditampilkan (membuang margin putih di sekeliling konten)
const CROP = { x: 30, y: 110, w: 665, h: 660 };

// origin = titik pusat objek (dalam % dari frame penuh) agar rotasi
// berputar di tempatnya, bukan di tengah frame
const COLLAGE_LAYERS = [
  {
    id: "star-left",
    kind: "star",
    src: "/assets/memories/polaroid/star-left.png",
    origin: "19% 56%",
  },
  {
    id: "star-right",
    kind: "star",
    src: "/assets/memories/polaroid/star-right.png",
    origin: "79% 49%",
  },
  {
    id: "polaroid-left",
    kind: "polaroid",
    src: "/assets/memories/polaroid/polaroid-left.png",
    origin: "24% 32%",
  },
  {
    id: "polaroid-right",
    kind: "polaroid",
    src: "/assets/memories/polaroid/polaroid-right.png",
    origin: "74% 68%",
  },
] as const;

/**
 * Photo collage: all layers are full-frame transparent PNGs stacked on top
 * of each other, cropped to the visible content. No card background.
 */
function PolaroidCollage({
  label,
  onClose,
}: {
  label: string;
  onClose: () => void;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Muncul satu per satu
      gsap.from(".collage-layer", {
        scale: 0.6,
        opacity: 0,
        duration: 0.7,
        ease: "back.out(1.6)",
        stagger: 0.12,
      });

      // Polaroid melayang pelan
      gsap.utils.toArray<HTMLElement>(".collage-polaroid").forEach((el, i) => {
        gsap.to(el, {
          y: i % 2 === 0 ? -9 : 9,
          rotation: i % 2 === 0 ? 2.5 : -2.5,
          duration: 2.2 + i * 0.5,
          ease: "sine.inOut",
          yoyo: true,
          repeat: -1,
          delay: 1.2,
        });
      });

      // Bintang bergoyang dan berputar kecil
      gsap.utils.toArray<HTMLElement>(".collage-star").forEach((el, i) => {
        gsap.to(el, {
          rotation: i % 2 === 0 ? 14 : -14,
          y: i % 2 === 0 ? 7 : -7,
          duration: 1.3 + i * 0.4,
          ease: "sine.inOut",
          yoyo: true,
          repeat: -1,
          delay: 1.2,
        });
      });
    }, wrapRef);

    return () => ctx.revert();
  }, []);

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      ref={wrapRef}
      style={{
        aspectRatio: `${CROP.w} / ${CROP.h}`,
        width: `min(94vw, 600px, calc(82vh * ${CROP.w} / ${CROP.h}))`,
      }}
      className="relative"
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

      {/* Stage seukuran frame penuh, digeser supaya hanya area konten terlihat */}
      <div
        style={{
          width: `${(FRAME_W / CROP.w) * 100}%`,
          height: `${(FRAME_H / CROP.h) * 100}%`,
          left: `${(-CROP.x / CROP.w) * 100}%`,
          top: `${(-CROP.y / CROP.h) * 100}%`,
        }}
        className="pointer-events-none absolute"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/assets/memories/polaroid/base.png"
          alt={label}
          draggable={false}
          className="absolute inset-0 h-full w-full select-none object-contain"
        />

        {COLLAGE_LAYERS.map((layer) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={layer.id}
            src={layer.src}
            alt=""
            draggable={false}
            style={{ transformOrigin: layer.origin }}
            className={`collage-layer absolute inset-0 h-full w-full select-none object-contain drop-shadow-md will-change-transform ${
              layer.kind === "star" ? "collage-star" : "collage-polaroid"
            }`}
          />
        ))}
      </div>
    </div>
  );
}

const CAMERA_PHOTO_COUNT = 28;
const CAMERA_PHOTOS = Array.from(
  { length: CAMERA_PHOTO_COUNT },
  (_, i) => `/assets/memories/camera/${i + 1}.png`,
);
const CAMERA_TEXT = "/assets/memories/camera/Text.png";

// z-index tiap foto. Default: foto 1 paling atas, foto 28 paling bawah.
// Kalau ada foto yang masih salah tumpukan, timpa nomornya di sini.
// Contoh: { 5: 40 } membuat foto 5 berada di atas semua foto lain.
const CAMERA_Z_OVERRIDE: Record<number, number> = {};

const getCameraZ = (photoNumber: number) =>
  CAMERA_Z_OVERRIDE[photoNumber] ?? CAMERA_PHOTO_COUNT - photoNumber + 1;

// Mode cek: isi dengan nomor foto (misal 7) untuk menampilkan foto itu saja,
// supaya kamu tahu nomor tersebut adalah foto yang mana. Kembalikan ke null setelah selesai.
const CAMERA_DEBUG_ONLY: number | null = null;

/**
 * Camera collage: 28 full-frame transparent PNGs pop in one by one (1 → 28),
 * then the text appears last, then everything floats gently.
 */
function CameraCollage({
  label,
  onClose,
}: {
  label: string;
  onClose: () => void;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [ratio, setRatio] = useState(1.5);

  useEffect(() => {
    const STAGGER = 0.09;
    const PHOTO_DURATION = 0.55;
    const TEXT_DURATION = 0.6;
    const introTotal =
      CAMERA_PHOTO_COUNT * STAGGER + PHOTO_DURATION + TEXT_DURATION;

    const ctx = gsap.context(() => {
      // 1. Foto muncul berurutan 1 → 28
      gsap.from(".camera-photo", {
        scale: 0.7,
        opacity: 0,
        y: 24,
        duration: PHOTO_DURATION,
        ease: "back.out(1.5)",
        stagger: STAGGER,
      });

      // 2. Teks muncul paling akhir
      gsap.from(".camera-text", {
        opacity: 0,
        y: 16,
        scale: 0.9,
        duration: TEXT_DURATION,
        ease: "back.out(1.6)",
        delay: CAMERA_PHOTO_COUNT * STAGGER + PHOTO_DURATION * 0.6,
      });

      // 3. Gerak kecil setelah semuanya muncul
      gsap.utils.toArray<HTMLElement>(".camera-photo").forEach((el, i) => {
        const dir = i % 2 === 0 ? 1 : -1;
        gsap.to(el, {
          y: dir * (2 + (i % 4)),
          x: -dir * (1 + (i % 3)),
          rotation: dir * (0.5 + (i % 3) * 0.3),
          duration: 2 + (i % 5) * 0.4,
          ease: "sine.inOut",
          yoyo: true,
          repeat: -1,
          delay: introTotal + (i % 7) * 0.15,
        });
      });

      gsap.to(".camera-text", {
        y: -4,
        duration: 1.8,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
        delay: introTotal,
      });
    }, wrapRef);

    return () => ctx.revert();
  }, []);

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      ref={wrapRef}
      style={{
        aspectRatio: `${ratio}`,
        width: `min(98vw, calc(96vh * ${ratio}))`,
      }}
      className="relative"
    >
      <h2 id="item-modal-title" className="sr-only">
        {label}
      </h2>

      <button
        type="button"
        onClick={onClose}
        aria-label="Tutup modal"
        className="fixed right-4 top-4 z-[100] flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-[#fdf8f0] text-base font-bold text-[#3b261d] shadow-lg transition-colors hover:bg-[#e5d0b3]"
      >
        &#10005;
      </button>

      <div className="pointer-events-none absolute inset-0">
        {CAMERA_PHOTOS.map((src, i) => {
          const photoNumber = i + 1;
          if (CAMERA_DEBUG_ONLY !== null && CAMERA_DEBUG_ONLY !== photoNumber) {
            return null;
          }

          return (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={src}
              src={src}
              alt=""
              draggable={false}
              style={{ zIndex: getCameraZ(photoNumber) }}
              onLoad={
                i === 0
                  ? (e) => {
                      const { naturalWidth: w, naturalHeight: h } =
                        e.currentTarget;
                      if (w && h) setRatio(w / h);
                    }
                  : undefined
              }
              className="camera-photo absolute inset-0 h-full w-full select-none object-contain will-change-transform"
            />
          );
        })}

        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={CAMERA_TEXT}
          alt={label}
          draggable={false}
          style={{ zIndex: CAMERA_PHOTO_COUNT + 10 }}
          className="camera-text absolute inset-0 h-full w-full select-none object-contain will-change-transform"
        />
      </div>
    </div>
  );
}

const NOTE_SLIDE_COUNT = 3;
const NOTE_BASE = (slide: number) =>
  `/assets/memories/notebook/Base-slide-${slide}.png`;
const NOTE_TEXT = "/assets/memories/notebook/text.png";

// Layer hias dipakai bersama oleh ketiga slide
const NOTE_LAYERS = [
  {
    name: "fish-top",
    kind: "fish",
    src: "/assets/memories/notebook/fish-top.png",
  },
  {
    name: "fish-bottom",
    kind: "fish",
    src: "/assets/memories/notebook/fish-bottom.png",
  },
  {
    name: "star-top",
    kind: "star",
    src: "/assets/memories/notebook/star-top.png",
  },
  {
    name: "star-bottom",
    kind: "star",
    src: "/assets/memories/notebook/star-bottom.png",
  },
] as const;

let cachedNoteOrigins: Record<string, string> | null = null;

/**
 * Menghitung titik pusat tiap layer (dari area yang tidak transparan),
 * dalam % terhadap frame penuh. Dipakai sebagai transform-origin supaya
 * ikan dan bintang berputar tepat di tempatnya.
 */
function useLayerOrigins(): Record<string, string> | null {
  const [origins, setOrigins] = useState<Record<string, string> | null>(
    () => cachedNoteOrigins,
  );

  useEffect(() => {
    if (cachedNoteOrigins) {
      setOrigins(cachedNoteOrigins);
      return;
    }

    let cancelled = false;

    const measure = (src: string) =>
      new Promise<string>((resolve) => {
        const img = new window.Image();
        img.onload = () => {
          try {
            const w = img.naturalWidth;
            const h = img.naturalHeight;
            const canvas = document.createElement("canvas");
            canvas.width = w;
            canvas.height = h;
            const ctx = canvas.getContext("2d");
            if (!ctx) return resolve("50% 50%");

            ctx.drawImage(img, 0, 0);
            const { data } = ctx.getImageData(0, 0, w, h);

            let minX = w;
            let minY = h;
            let maxX = -1;
            let maxY = -1;
            for (let y = 0; y < h; y++) {
              for (let x = 0; x < w; x++) {
                if (data[(y * w + x) * 4 + 3] > 16) {
                  if (x < minX) minX = x;
                  if (x > maxX) maxX = x;
                  if (y < minY) minY = y;
                  if (y > maxY) maxY = y;
                }
              }
            }
            if (maxX < minX || maxY < minY) return resolve("50% 50%");

            const cx = (((minX + maxX) / 2) / w) * 100;
            const cy = (((minY + maxY) / 2) / h) * 100;
            resolve(`${cx.toFixed(2)}% ${cy.toFixed(2)}%`);
          } catch {
            resolve("50% 50%");
          }
        };
        img.onerror = () => resolve("50% 50%");
        img.src = src;
      });

    Promise.all(NOTE_LAYERS.map((l) => measure(l.src))).then((list) => {
      if (cancelled) return;
      const map: Record<string, string> = {};
      NOTE_LAYERS.forEach((l, i) => {
        map[l.name] = list[i];
      });
      cachedNoteOrigins = map;
      setOrigins(map);
    });

    return () => {
      cancelled = true;
    };
  }, []);

  return origins;
}

/**
 * Satu slide: kertas statis + ikan dan bintang sebagai layer terpisah.
 */
function NotebookSlide({
  slide,
  label,
  origins,
}: {
  slide: number;
  label: string;
  origins: Record<string, string>;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [ratio, setRatio] = useState(1871 / 2907);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const startLoops = () => {
        // Ikan berenang pelan ke kiri-kanan dan naik-turun
        gsap.utils.toArray<HTMLElement>(".note-fish").forEach((el, i) => {
          const dir = i % 2 === 0 ? 1 : -1;
          gsap.to(el, {
            x: dir * 10,
            y: -dir * 6,
            rotation: dir * 8,
            duration: 2.1 + i * 0.45,
            ease: "sine.inOut",
            yoyo: true,
            repeat: -1,
          });
        });

        // Bintang berputar kecil, naik-turun, dan berdenyut lembut
        gsap.utils.toArray<HTMLElement>(".note-star").forEach((el, i) => {
          const dir = i % 2 === 0 ? 1 : -1;
          gsap.to(el, {
            rotation: dir * 20,
            y: dir * 5,
            scale: 1.12,
            duration: 1.6 + i * 0.35,
            ease: "sine.inOut",
            yoyo: true,
            repeat: -1,
          });
        });
      };

      const tl = gsap.timeline({ onComplete: startLoops });
      tl.from(".note-base", {
        opacity: 0,
        y: 16,
        duration: 0.45,
        ease: "power2.out",
      }).from(
        ".note-layer",
        {
          scale: 0.5,
          opacity: 0,
          duration: 0.55,
          ease: "back.out(1.7)",
          stagger: 0.08,
        },
        "-=0.15",
      );
    }, wrapRef);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={wrapRef}
      style={{
        aspectRatio: `${ratio}`,
        width: `min(86vw, 400px, calc(70vh * ${ratio}))`,
      }}
      className="pointer-events-none relative"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={NOTE_BASE(slide)}
        alt={`${label} ${slide}`}
        draggable={false}
        onLoad={(e) => {
          const { naturalWidth: w, naturalHeight: h } = e.currentTarget;
          if (w && h) setRatio(w / h);
        }}
        className="note-base absolute inset-0 h-full w-full select-none object-contain drop-shadow-2xl"
      />

      {NOTE_LAYERS.map((layer) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={layer.name}
          src={layer.src}
          alt=""
          draggable={false}
          style={{ transformOrigin: origins[layer.name] ?? "50% 50%" }}
          className={`note-layer absolute inset-0 z-10 h-full w-full select-none object-contain will-change-transform ${
            layer.kind === "star" ? "note-star" : "note-fish"
          }`}
        />
      ))}

      {slide === 1 && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={NOTE_TEXT}
          alt=""
          draggable={false}
          className="note-base absolute inset-0 z-20 h-full w-full select-none object-contain"
        />
      )}
    </div>
  );
}

/**
 * Buku catatan 3 slide dengan tombol Prev / Next.
 */
function NotebookCard({
  label,
  onClose,
}: {
  label: string;
  onClose: () => void;
}) {
  const [slide, setSlide] = useState(1);
  const origins = useLayerOrigins();

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="relative flex flex-col items-center"
    >
      <h2 id="item-modal-title" className="sr-only">
        {label}
      </h2>

      <button
        type="button"
        onClick={onClose}
        aria-label="Tutup modal"
        className="absolute -right-2 -top-2 z-[100] flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[#fdf8f0] text-base font-bold text-[#3b261d] shadow-lg transition-colors hover:bg-[#e5d0b3]"
      >
        &#10005;
      </button>

      {/* key = slide, supaya animasi masuk diulang tiap pindah slide */}
      {origins && (
        <NotebookSlide
          key={slide}
          slide={slide}
          label={label}
          origins={origins}
        />
      )}

      <div className="mt-4 flex items-center gap-3">
        <button
          type="button"
          onClick={() => setSlide((s) => Math.max(1, s - 1))}
          disabled={slide === 1}
          className="cursor-pointer rounded-full border border-[#e7d6be]/80 bg-[#fdf8f0]/95 px-4 py-1.5 text-xs font-semibold text-[#3b261d] shadow-md transition-all hover:bg-[#f0e3d0] disabled:cursor-not-allowed disabled:opacity-40"
        >
          &larr; Prev
        </button>

        <span className="rounded-full bg-[#3b261d]/75 px-3 py-1 text-xs font-semibold tracking-wider text-[#fdf8f0] backdrop-blur-sm">
          {slide} / {NOTE_SLIDE_COUNT}
        </span>

        <button
          type="button"
          onClick={() => setSlide((s) => Math.min(NOTE_SLIDE_COUNT, s + 1))}
          disabled={slide === NOTE_SLIDE_COUNT}
          className="cursor-pointer rounded-full bg-[#9f1239] px-4 py-1.5 text-xs font-semibold text-white shadow-md transition-all hover:bg-[#be123c] disabled:cursor-not-allowed disabled:opacity-40"
        >
          Next &rarr;
        </button>
      </div>
    </div>
  );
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
  const hasMultiplePages = images.length > 1;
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

      {/* Prev / Next hanya muncul jika gambar lebih dari satu */}
      {hasMultiplePages && (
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
      )}
    </div>
  );
}

/**
 * Media modal tanpa kartu: video ditampilkan lewat canvas dengan latar putih
 * dibuat transparan. Audio tetap diputar dari elemen <video>.
 */
function MediaMemoryModal({
  item,
  onClose,
}: {
  item: RoomItem;
  onClose: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ratio, setRatio] = useState(1);

  useEffect(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    // Piksel dengan kanal terendah >= HIGH jadi transparan penuh,
    // antara LOW dan HIGH transparan sebagian (tepi halus).
    const LOW = 205;
    const HIGH = 248;
    const INV_RANGE = 255 / (HIGH - LOW);
    const MAX_W = 640;
    let raf = 0;
    let stopped = false;
    let lastTime = -1;

    const setupSize = () => {
      const vw = video.videoWidth;
      const vh = video.videoHeight;
      if (!vw || !vh) return;
      const scale = Math.min(1, MAX_W / vw);
      canvas.width = Math.round(vw * scale);
      canvas.height = Math.round(vh * scale);
      setRatio(vw / vh);
    };

    const draw = () => {
      if (stopped) return;
      if (
        video.readyState >= 2 &&
        canvas.width > 0 &&
        video.currentTime !== lastTime
      ) {
        lastTime = video.currentTime;
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const frame = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const d = frame.data;
        for (let i = 0; i < d.length; i += 4) {
          const m = Math.min(d[i], d[i + 1], d[i + 2]);
          if (m >= HIGH) {
            d[i + 3] = 0;
          } else if (m > LOW) {
            d[i + 3] = Math.round((HIGH - m) * INV_RANGE);
          }
        }
        ctx.putImageData(frame, 0, 0);
      }
      raf = requestAnimationFrame(draw);
    };

    video.addEventListener("loadedmetadata", setupSize);
    setupSize();

    video.currentTime = 0;
    video.muted = false;
    video.volume = 1;
    video.play().catch(() => {});
    raf = requestAnimationFrame(draw);

    return () => {
      stopped = true;
      cancelAnimationFrame(raf);
      video.removeEventListener("loadedmetadata", setupSize);
      video.pause();
      video.currentTime = 0;
    };
  }, [item.id, item.video]);

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="relative flex w-full max-w-md flex-col items-center text-center"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Tutup modal"
        className="absolute -right-2 -top-2 z-30 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[#fdf8f0] text-base font-bold text-[#3b261d] shadow-lg transition-colors hover:bg-[#e5d0b3]"
      >
        &#10005;
      </button>

      <p className="px-10 text-xs font-semibold uppercase tracking-wider text-[#fde68a] drop-shadow-[0_2px_4px_rgba(0,0,0,0.7)]">
        {item.subtitle}
      </p>
      <h2
        id="item-modal-title"
        className="mt-1 px-6 text-xl font-bold leading-snug text-[#fff8ee] drop-shadow-[0_2px_6px_rgba(0,0,0,0.7)] sm:text-2xl"
      >
        {item.title}
      </h2>

      {item.video && (
        <>
          {/* Video asli disembunyikan, hanya dipakai untuk suara & sumber frame */}
          <video
            ref={videoRef}
            src={item.video}
            autoPlay
            playsInline
            loop
            className="pointer-events-none absolute h-px w-px opacity-0"
          />
          <canvas
            ref={canvasRef}
            style={{
              aspectRatio: `${ratio}`,
              width: `min(88vw, 400px, calc(50vh * ${ratio}))`,
            }}
            className="mt-3 h-auto drop-shadow-[0_0_3px_rgba(255,255,255,0.9)]"
          />
        </>
      )}

      {item.message && (
        <p className="mt-3 px-4 text-sm leading-relaxed text-[#fff8ee] drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] sm:text-base">
          {item.message}
        </p>
      )}
    </div>
  );
}

/**
 * Birthday memory modal displayed when an interactive desk item is clicked.
 */
export function ItemMemoryModal({
  item,
  onClose,
  isPlaying = false,
  onToggleAudio,
}: ItemMemoryModalProps) {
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
      {item.id === "polaroid" ? (
        <PolaroidCollage key={item.id} label={item.label} onClose={onClose} />
      ) : item.id === "camera" ? (
        <CameraCollage key={item.id} label={item.label} onClose={onClose} />
      ) : item.id === "notebook" ? (
        <NotebookCard key={item.id} label={item.label} onClose={onClose} />
      ) : item.id === "cd-case" ? (
        <CassetteDisc
          key={item.id}
          label={item.label}
          audio={item.audio}
          isPlaying={isPlaying}
          onToggleAudio={onToggleAudio}
          onClose={onClose}
        />
      ) : hasImages && item.audio ? (
        <CassetteViewer
          key={item.id}
          label={item.label}
          image={item.images![0]}
          audio={item.audio}
          isPlaying={isPlaying}
          onToggleAudio={onToggleAudio}
          onClose={onClose}
        />
      ) : hasImages ? (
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

          {item.audio && (
            <div className="mt-4">
              <AudioButton
                audio={item.audio}
                isPlaying={isPlaying}
                onToggleAudio={onToggleAudio}
              />
            </div>
          )}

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