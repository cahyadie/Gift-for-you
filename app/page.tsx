"use client";

import { type MouseEvent, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { FLOWERS } from "@/app/data/gift-scene";
import { EnvelopeStage } from "@/app/components/EnvelopeStage";
import { BirthdayRoom } from "@/app/components/BirthdayRoom";
import { FlowerCurtain } from "@/app/components/FlowerCurtain";
import Image from "next/image";

export default function Home() {
  const containerRef = useRef<HTMLElement>(null);
  const openCtxRef = useRef<gsap.Context | null>(null);
  const bloomCtxRef = useRef<gsap.Context | null>(null);
  const [isOpened, setIsOpened] = useState(false);
  const [canClickHeart, setCanClickHeart] = useState(false);
  const [isBlooming, setIsBlooming] = useState(false);
  const [isRoomActive, setIsRoomActive] = useState(false);
  const [isTransitionDone, setIsTransitionDone] = useState(false);
  const FLAP_OPEN_Y_PERCENT = 16;

  useEffect(() => {
    return () => {
      bloomCtxRef.current?.revert();
      openCtxRef.current?.revert();
    };
  }, []);

  const handleOpenEnvelope = () => {
    if (isOpened) return;
    setIsOpened(true);

    openCtxRef.current?.revert();
    openCtxRef.current = gsap.context(() => {
      const tl = gsap.timeline();

      tl.fromTo(
        ".flap-top",
        { rotateX: 180, yPercent: 0 },
        {
          rotateX: 0,
          yPercent: FLAP_OPEN_Y_PERCENT,
          duration: 0.65,
          ease: "power2.inOut",
        },
      )
        .set(".flap-top", { zIndex: 15 }, 0.32)
        .to(
          ".letter-card",
          {
            yPercent: -48,
            duration: 0.75,
            ease: "back.out(1.4)",
          },
          "-=0.2",
        )
        .fromTo(
          ".heart-button",
          { scale: 0, opacity: 0 },
          {
            scale: 1,
            opacity: 1,
            duration: 0.5,
            ease: "back.out(1.8)",
            onStart: () => setCanClickHeart(true),
          },
          "-=0.1",
        )
        .to(".heart-button-pulse", {
          scale: 1.08,
          duration: 0.65,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
    }, containerRef);
  };

  const handleBloomFlowers = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (!canClickHeart || isBlooming) return;
    setIsBlooming(true);

    bloomCtxRef.current?.revert();
    bloomCtxRef.current = gsap.context(() => {
      gsap.killTweensOf(".heart-button-pulse");

      const flowerEls = gsap.utils.toArray<HTMLElement>(".flower-item");
      const vw = window.innerWidth;
      const vh = window.innerHeight;

      // Durasi mekar tiap bunga & waktu mulai fase bunga di timeline
      const BLOOM_DURATION = 1.1;
      const BLOOM_START = 0.25 - 0.1; // heart (0.25s) lalu overlap -0.1s

      const tl = gsap.timeline({
        onComplete: () => {
          setIsRoomActive(true);
          setIsTransitionDone(true);
        },
      });

      // 1. Heart menghilang
      tl.to(".heart-button", {
        scale: 0,
        opacity: 0,
        duration: 0.25,
        ease: "back.in(1.7)",
      });

      // 2. Bunga mekar dari tengah layar ke posisi masing-masing
      tl.fromTo(
        ".flower-item",
        {
          xPercent: -50,
          yPercent: -50,
          // mulai dari titik tengah layar
          x: (i: number) => (-(FLOWERS[i]?.left ?? 50) + 50) * (vw / 100),
          y: (i: number) => (-(FLOWERS[i]?.top ?? 50) + 50) * (vh / 100),
          rotation: (i: number) => (FLOWERS[i]?.rotation ?? 0) - 120,
          scale: 0,
          opacity: 0,
        },
        {
          x: 0,
          y: 0,
          rotation: (i: number) => FLOWERS[i]?.rotation ?? 0,
          scale: (i: number) => FLOWERS[i]?.targetScale ?? 1.5,
          opacity: 1,
          duration: BLOOM_DURATION,
          ease: "back.out(1.5)",
          stagger: (i: number) => FLOWERS[i]?.delay ?? 0,
        },
        "-=0.1",
      );

      // 3. Gerak kecil (sway) per bunga, mulai setelah bunga itu selesai mekar
      flowerEls.forEach((el, i) => {
        const f = FLOWERS[i];
        if (!f) return;

        gsap.to(el, {
          x: `+=${f.swayX}`,
          y: `+=${f.swayY}`,
          rotation: `+=${f.swayRot}`,
          duration: f.swayDuration,
          ease: "sine.inOut",
          repeat: -1,
          yoyo: true,
          delay: BLOOM_START + f.delay + BLOOM_DURATION,
        });
      });

      // 4. Room muncul
      tl.to(
        ".room-scene",
        { opacity: 1, duration: 0.7, ease: "power1.inOut" },
        "+=0.35",
      ).fromTo(
        ".room-scene",
        { scale: 1.05 },
        {
          scale: 1,
          duration: 3.2,
          ease: "power2.out",
          immediateRender: false,
        },
        "<",
      );

      // 5. Bunga jatuh & menghilang (sway dimatikan dulu)
      tl.add(() => {
        flowerEls.forEach((el) => gsap.killTweensOf(el, "x,y,rotation"));
      }, "<0.45").to(
        ".flower-item",
        {
          y: (i: number) => FLOWERS[i]?.fallY ?? 300,
          x: (i: number) => FLOWERS[i]?.driftX ?? 0,
          rotation: (i: number) =>
            (FLOWERS[i]?.rotation ?? 0) + (FLOWERS[i]?.fallTilt ?? 15),
          opacity: 0,
          duration: 2.8,
          ease: "sine.inOut",
          stagger: {
            amount: 0.9,
            from: "random",
          },
        },
        "<",
      );
    }, containerRef);
  };

  return (
    <main
      ref={containerRef}
      className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-[#f4efe6]"
    >
      {/* Background awal (di bawah amplop) */}
      <Image
        src="/assets/background.jpg"
        alt=""
        fill
        priority
        sizes="100vw"
        className="pointer-events-none z-0 select-none object-cover"
      />

      {!isRoomActive && (
        <EnvelopeStage
          isOpened={isOpened}
          canClickHeart={canClickHeart}
          isBlooming={isBlooming}
          onOpenEnvelope={handleOpenEnvelope}
          onBloomFlowers={handleBloomFlowers}
        />
      )}
      <BirthdayRoom isRoomActive={isRoomActive} />
      {!isTransitionDone && <FlowerCurtain />}
    </main>
  );
}
