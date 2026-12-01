"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Counter from "@/components/Machine/Counter";
import clsx from "clsx";

const SLEEVE_COLORS = [
  "#2f5c2a",
  "#7a342c",
  "#d9d7cd",
  "#c9862b",
  "#1a3818",
  "#b08d4f",
];

const SLEEVE_COUNT = 15;

const SLEEVES = Array.from({ length: SLEEVE_COUNT }, (_, i) => {
  const y = 144 + ((i * 7) % 11);
  return {
    x: 76 + i * 14,
    y,
    h: 304 - y,
    angle: (i % 2 === 0 ? -1 : 1) * (0.8 + ((i * 3) % 8) / 10),
    color: SLEEVE_COLORS[i % SLEEVE_COLORS.length],
  };
});

const sleeveCenterX = (i: number) => 76 + i * 14 + 5.5;

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

interface Pick {
  index: number;
  pop: string;
  delay: string;
}

interface CrateMachineProps {
  value: number;
  onValueChange: (value: number) => void;
  /** true while the shuffle request is in flight — the machine riffles and the gantry sweeps */
  isShuffling: boolean;
  /** number of results once they arrive, null when idle / reset */
  resultCount: number | null;
  /** compact mode once results are displayed */
  compact?: boolean;
  /** reports the sleeve colors of the popped picks, for result-card continuity */
  onPicked?: (colors: string[]) => void;
}

export default function CrateMachine({
  value,
  onValueChange,
  isShuffling,
  resultCount,
  compact = false,
  onPicked,
}: CrateMachineProps) {
  const [picks, setPicks] = useState<Pick[]>([]);
  const carriageRef = useRef<SVGGElement>(null);
  const animRef = useRef<Animation | null>(null);
  const popTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // The counter is an HTML overlay (foreignObject breaks on iOS Safari),
  // so it scales with the SVG and also keeps − / + aligned dead-center with 03.
  const machineRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(compact ? 248 / 360 : 310 / 360);
  useEffect(() => {
    const el = machineRef.current;
    if (!el) return;
    const update = () => {
      if (el.clientWidth > 0) setScale(el.clientWidth / 360);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const stopCarriage = useCallback(() => {
    animRef.current?.cancel();
    animRef.current = null;
  }, []);

  // idle: the carriage drifts along the rail
  useEffect(() => {
    const carriage = carriageRef.current;
    if (!carriage?.animate || prefersReducedMotion()) return;
    if (!isShuffling && resultCount === null) {
      stopCarriage();
      animRef.current = carriage.animate(
        [
          { transform: "translateX(0px)" },
          { transform: "translateX(-70px)", offset: 0.25 },
          { transform: "translateX(70px)", offset: 0.75 },
          { transform: "translateX(0px)" },
        ],
        { duration: 12000, iterations: Infinity, easing: "ease-in-out" }
      );
    }
    return stopCarriage;
  }, [isShuffling, resultCount, stopCarriage]);

  // shuffling: fast sweep while the request is in flight
  useEffect(() => {
    const carriage = carriageRef.current;
    if (!isShuffling) return;
    setPicks([]);
    if (!carriage?.animate || prefersReducedMotion()) return;
    stopCarriage();
    animRef.current = carriage.animate(
      [{ transform: "translateX(-86px)" }, { transform: "translateX(86px)" }],
      {
        duration: 800,
        direction: "alternate",
        iterations: Infinity,
        easing: "ease-in-out",
      }
    );
    return stopCarriage;
  }, [isShuffling, stopCarriage]);

  // results arrived: lock over one zone, pop the adjacent block
  useEffect(() => {
    const carriage = carriageRef.current;
    if (resultCount === null) {
      setPicks([]);
      return;
    }
    if (resultCount === 0) {
      stopCarriage();
      return;
    }
    const n = Math.min(resultCount, 5);
    const start = 1 + Math.floor(Math.random() * (SLEEVE_COUNT - 1 - n));
    const mid = (n - 1) / 2;
    const block: Pick[] = Array.from({ length: n }, (_, k) => ({
      index: start + k,
      pop: `${-(18 + Math.random() * 10)}px`,
      delay: `${Math.abs(k - mid) * 0.1}s`,
    }));
    const stopX = sleeveCenterX(start + mid) - 180;

    stopCarriage();
    if (carriage?.animate && !prefersReducedMotion()) {
      animRef.current = carriage.animate(
        [{ transform: `translateX(${stopX}px)` }],
        { duration: 400, fill: "forwards", easing: "ease-out" }
      );
    }
    popTimer.current = setTimeout(
      () => {
        setPicks(block);
        onPicked?.(block.map((p) => SLEEVES[p.index].color));
      },
      prefersReducedMotion() ? 0 : 380
    );
    return () => {
      if (popTimer.current) clearTimeout(popTimer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resultCount]);

  // Odometer center sits 115 SVG units above the bottom edge of viewBox 0 56 360 378
  const stepHalf = compact ? 19 : 22;
  const stepMarginBottom = Math.max(0, Math.round(scale * 115) - stepHalf);

  const stepClass = clsx(
    "flex-none rounded-full bg-olive text-foreground font-black leading-none select-none cursor-pointer",
    "inline-flex items-center justify-center",
    "shadow-[0_3px_0_var(--color-olive-dark)] transition-all duration-120",
    "hover:bg-olive-hover hover:translate-y-[1px] active:translate-y-[2px]",
    "disabled:opacity-45 disabled:pointer-events-none",
    compact ? "size-[38px] text-[20px]" : "size-[44px] text-[24px]"
  );

  return (
    <div className="flex w-full items-end justify-center gap-3 sm:gap-4">
      <button
        type="button"
        className={stepClass}
        style={{ marginBottom: stepMarginBottom }}
        onClick={() => onValueChange(value > 1 ? value - 1 : 1)}
        aria-label="Fewer picks"
        disabled={value <= 1 || isShuffling}
      >
        −
      </button>

      <div
        ref={machineRef}
        className={clsx(
          "relative min-w-0 flex-1 transition-[max-width] duration-300",
          compact ? "max-w-[248px]" : "max-w-[310px]"
        )}
      >
        <svg
          viewBox="0 56 360 378"
          className="crate-machine block w-full h-auto"
          data-shuffling={isShuffling}
          role="img"
          aria-label="Crate machine: a selector arm sweeps a crate of records and pulls out your picks"
        >
          {/* gantry posts + rail */}
          <rect x="48" y="88" width="9" height="168" rx="4.5" fill="var(--color-olive-dark)" />
          <rect x="303" y="88" width="9" height="168" rx="4.5" fill="var(--color-olive-dark)" />
          <rect x="52" y="88" width="256" height="9" rx="4.5" fill="var(--color-olive)" />
          <rect x="56" y="90" width="248" height="2" rx="1" fill="var(--color-olive-hover)" opacity="0.55" />

          {/* carriage */}
          <g transform="translate(180 93)">
            <g ref={carriageRef}>
              <rect x="-17" y="-9" width="34" height="18" rx="4.5" fill="var(--color-foreground)" />
              <circle cx="-9" cy="-11" r="3.2" fill="var(--color-olive-dark)" />
              <circle cx="9" cy="-11" r="3.2" fill="var(--color-olive-dark)" />
              <path d="M-6.5 9 L6.5 9 L0 23 Z" fill="#c9862b" />
            </g>
          </g>

          {/* sleeves */}
          <g>
            {SLEEVES.map((s, i) => {
              const pick = picks.find((p) => p.index === i);
              return (
                <g
                  key={i}
                  className={pick ? "crate-wrap picked" : "crate-wrap"}
                  style={
                    pick
                      ? ({
                          "--pop": pick.pop,
                          animationDelay: pick.delay,
                        } as React.CSSProperties)
                      : undefined
                  }
                >
                  <g className="crate-peek">
                    <circle cx={s.x + 5.5} cy={s.y + 4} r="8.5" fill="#141413" />
                    <circle cx={s.x + 5.5} cy={s.y + 4} r="3" fill={s.color} />
                  </g>
                  <g
                    className="crate-sleeve"
                    style={{ "--i": i, "--a": `${s.angle}deg` } as React.CSSProperties}
                  >
                    <rect x={s.x} y={s.y} width="11" height={s.h} rx="2.5" fill={s.color} />
                  </g>
                </g>
              );
            })}
          </g>

          {/* crate front */}
          <rect x="56" y="250" width="248" height="154" rx="11" fill="var(--color-olive)" />
          <rect x="56" y="250" width="248" height="15" rx="7.5" fill="var(--color-olive-dark)" />
          <rect x="64" y="266" width="232" height="2" rx="1" fill="var(--color-olive-hover)" opacity="0.4" />

          {/* recessed counter bezel + crisp odometer window */}
          <rect x="136" y="295" width="88" height="48" rx="10" fill="var(--color-olive-dark)" />
          <rect x="140" y="300" width="80" height="38" rx="7" fill="var(--color-foreground)" />

          {/* slats */}
          <rect x="72" y="358" width="216" height="8" rx="4" fill="var(--color-olive-dark)" />
          <rect x="72" y="378" width="216" height="8" rx="4" fill="var(--color-olive-dark)" />

          {/* feet + ground shadow */}
          <rect x="72" y="404" width="28" height="10" rx="3.5" fill="var(--color-olive-dark)" />
          <rect x="260" y="404" width="28" height="10" rx="3.5" fill="var(--color-olive-dark)" />
          <ellipse cx="180" cy="422" rx="134" ry="7.5" fill="#000000" opacity="0.28" />
        </svg>

        {/* rolling Figtree odometer scaled to machine width */}
        <div
          className="pointer-events-none absolute left-1/2"
          style={{
            top: `${((319 - 56) / 378) * 100}%`,
            transform: `translate(-50%, -50%) scale(${scale})`,
          }}
        >
          <Counter
            value={value}
            places={[10, 1]}
            fontSize={24}
            padding={2}
            gap={2}
            textColor="var(--color-background)"
            fontWeight={900}
            gradientHeight={0}
          />
        </div>
      </div>

      <button
        type="button"
        className={stepClass}
        style={{ marginBottom: stepMarginBottom }}
        onClick={() => onValueChange(value < 10 ? value + 1 : 10)}
        aria-label="More picks"
        disabled={value >= 10 || isShuffling}
      >
        +
      </button>
    </div>
  );
}
