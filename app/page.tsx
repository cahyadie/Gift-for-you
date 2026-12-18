"use client";

import { type MouseEvent, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { FLOWERS } from "@/app/data/gift-scene";
import { EnvelopeStage } from "@/app/components/EnvelopeStage";
import { BirthdayRoom } from "@/app/components/BirthdayRoom";
import { FlowerCurtain } from "@/app/components/FlowerCurtain";

export default function Home() {
  const containerRef = useRef<HTMLElement>(null);
  const openCtxRef = useRef<gsap.Context | null>(null);
  const bloomCtxRef = useRef<gsap.Context | null>(null);
  const [isOpened, setIsOpened] = useState(false);
  const [canClickHeart, setCanClickHeart] = useState(false);
  const [isBlooming, setIsBlooming] = useState(false);
  const [isRoomActive, setIsRoomActive] = useState(false);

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
        { rotateX: 180 },
        {
          rotateX: 0,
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

      const tl = gsap.timeline({
        onComplete: () => {
          setIsRoomActive(true);
        },
      });

      tl.to(".heart-button", {
        scale: 0,
        opacity: 0,
        duration: 0.25,
        ease: "back.in(1.7)",
      })
        .fromTo(
          ".flower-item",
          {
            xPercent: -50,
            yPercent: -50,
            rotation: (index: number) => FLOWERS[index]?.rotation ?? 0,
            scale: 0,
            opacity: 0,
          },
          {
            opacity: 1,
            scale: (index: number) => FLOWERS[index]?.targetScale ?? 1.5,
            duration: 0.8,
            ease: "back.out(1.25)",
            stagger: (index: number) => FLOWERS[index]?.delay ?? 0,
          },
          "-=0.1",
        )
        .to(
          ".room-scene",
          {
            opacity: 1,
            duration: 0.7,
            ease: "power1.inOut",
          },
          "+=0.35",
        )
        .fromTo(
          ".room-scene",
          { scale: 1.05 },
          {
            scale: 1,
            duration: 3.2,
            ease: "power2.out",
            immediateRender: false,
          },
          "<",
        )
        .to(
          ".flower-item",
          {
            y: (index: number) => FLOWERS[index]?.fallY ?? 300,
            x: (index: number) => FLOWERS[index]?.driftX ?? 0,
            rotation: (index: number) =>
              (FLOWERS[index]?.rotation ?? 0) +
              (FLOWERS[index]?.fallTilt ?? 15),
            opacity: 0,
            duration: 2.8,
            ease: "sine.inOut",
            stagger: {
              amount: 0.9,
              from: "random",
            },
          },
          "<0.45",
        );
    }, containerRef);
  };

  return (
    <main
      ref={containerRef}
      className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-[#f4efe6]"
    >
      <EnvelopeStage
        isOpened={isOpened}
        canClickHeart={canClickHeart}
        isBlooming={isBlooming}
        onOpenEnvelope={handleOpenEnvelope}
        onBloomFlowers={handleBloomFlowers}
      />
      <BirthdayRoom isRoomActive={isRoomActive} />
      <FlowerCurtain />
    </main>
  );
}
