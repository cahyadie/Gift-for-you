"use client";

import Image from "next/image";
import { type MouseEvent } from "react";

interface EnvelopeStageProps {
  isOpened: boolean;
  canClickHeart: boolean;
  isBlooming: boolean;
  onOpenEnvelope: () => void;
  onBloomFlowers: (e: MouseEvent<HTMLButtonElement>) => void;
}

/**
 * Interactive layered envelope with letter reveal and heart trigger button.
 */
export function EnvelopeStage({
  isOpened,
  canClickHeart,
  isBlooming,
  onOpenEnvelope,
  onBloomFlowers,
}: EnvelopeStageProps) {
  return (
    <div
      onClick={onOpenEnvelope}
      className={`relative aspect-[1792/1259] w-[320px] select-none transition-transform duration-300 sm:w-[380px] ${
        isOpened ? "cursor-default" : "cursor-pointer hover:scale-[1.03]"
      }`}
      style={{ perspective: "1200px" }}
    >
      <Image
        src="/assets/envelope/envelope-back.png"
        alt="Envelope Back"
        width={1792}
        height={1259}
        loading="eager"
        className="pointer-events-none absolute inset-0 z-10 h-full w-full max-w-none"
      />

      <Image
        src="/assets/envelope/letter-card.png"
        alt="Letter Card"
        width={1582}
        height={1259}
        loading="eager"
        style={{
          left: "11%",
          top: "6%",
          width: "78%",
          height: "90%",
        }}
        className="letter-card pointer-events-none absolute z-20 max-w-none object-contain"
      />

      <div className="pointer-events-none absolute inset-0 z-30 overflow-hidden">
        <Image
          src="/assets/envelope/flap-left.png"
          alt="Flap Left"
          width={805}
          height={1334}
          loading="eager"
          style={{
            left: "-1.172%",
            top: "-4.527%",
            width: "44.922%",
            height: "105.957%",
          }}
          className="absolute z-10 max-w-none"
        />

        <Image
          src="/assets/envelope/flap-right.png"
          alt="Flap Right"
          width={756}
          height={1282}
          loading="eager"
          style={{
            right: "-0.056%",
            top: "-1.827%",
            width: "42.188%",
            height: "101.827%",
          }}
          className="absolute z-10 max-w-none"
        />

        <Image
          src="/assets/envelope/flap-bottom.png"
          alt="Flap Bottom"
          width={1869}
          height={730}
          loading="eager"
          style={{
            left: "-2.176%",
            bottom: "-1.271%",
            width: "104.297%",
            height: "57.983%",
          }}
          className="absolute z-20 max-w-none"
        />
      </div>

      <Image
        src="/assets/envelope/flap-top.png"
        alt="Flap Top"
        width={1793}
        height={827}
        loading="eager"
        style={{
          left: "0%",
          bottom: "100%",
          width: "100.056%",
          height: "65.687%",
          transformOrigin: "50% 100%",
        }}
        className="flap-top pointer-events-none absolute z-40 max-w-none [filter:drop-shadow(0_-3px_5px_rgba(0,0,0,0.35))] [transform:rotateX(180deg)]"
      />

      <Image
        src="/assets/envelope/wax-seal.png"
        alt="Wax Seal"
        width={887}
        height={941}
        loading="eager"
        style={{
          left: "50%",
          top: "64%",
          width: "19%",
          height: "auto",
          transform: "translate(-50%, -50%)",
        }}
        className="wax-seal pointer-events-none absolute z-[45] max-w-none [filter:drop-shadow(0_4px_6px_rgba(0,0,0,0.45))]"
      />

      <div className="pointer-events-none absolute left-1/2 top-[29%] z-[46] -translate-x-1/2 -translate-y-1/2">
        <button
          type="button"
          onClick={onBloomFlowers}
          disabled={!canClickHeart || isBlooming}
          aria-label="Click untuk memunculkan bunga"
          className={`heart-button opacity-0 ${
            canClickHeart && !isBlooming
              ? "pointer-events-auto cursor-pointer"
              : "pointer-events-none"
          }`}
        >
          <span className="heart-button-pulse block h-16 w-16 sm:h-20 sm:w-20">
            <span className="relative flex h-full w-full items-center justify-center transition-transform duration-200 hover:scale-110 active:scale-95">
              <svg
                viewBox="0 0 24 24"
                className="h-full w-full drop-shadow-[0_4px_10px_rgba(159,18,57,0.5)]"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient
                    id="heartGrad"
                    x1="0%"
                    y1="0%"
                    x2="0%"
                    y2="100%"
                  >
                    <stop offset="0%" stopColor="#f43f5e" />
                    <stop offset="55%" stopColor="#e11d48" />
                    <stop offset="100%" stopColor="#9f1239" />
                  </linearGradient>
                </defs>
                <path
                  fill="url(#heartGrad)"
                  d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
                />
              </svg>
              <span className="absolute -translate-y-0.5 text-xs font-bold tracking-wider text-white drop-shadow-sm sm:text-sm">
                click
              </span>
            </span>
          </span>
        </button>
      </div>
    </div>
  );
}
