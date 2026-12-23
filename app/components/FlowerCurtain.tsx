"use client";

import Image from "next/image";
import { FLOWERS } from "@/app/data/gift-scene";

/**
 * Full-screen flower transition curtain animated via GSAP `.flower-item` selectors.
 */
export function FlowerCurtain() {
  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      {FLOWERS.map((flower) => (
        <Image
          key={flower.id}
          src={flower.src}
          alt="Flower"
          width={256}
          height={256}
          sizes="11.5vmax"
          loading="eager"
          style={{
            top: `${flower.top}%`,
            left: `${flower.left}%`,
          }}
          className="flower-item absolute h-[11.5vmax] min-h-[104px] w-[11.5vmax] min-w-[104px] max-w-none object-contain opacity-0 will-change-transform"
        />
      ))}
    </div>
  );
}
