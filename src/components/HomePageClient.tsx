"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import CrateMachine from "@/components/Machine/CrateMachine";
import Video from "@/types/video";
import VideoGrid from "@/components/Videos/VideoGrid";
import ShuffleButton from "@/components/Machine/ShuffleButton";
import { AnimatePresence, motion } from "motion/react";
import { toast } from "sonner";
import DisplayToggle from "@/components/Videos/DisplayToggle";
import BackButton from "@/components/BackButton";

interface HomePageClientProps {
  shuffleAction: (value: number, tags: string[]) => Promise<Video[]>;
  availableTags?: string[];
}

export default function HomePageClient({
  shuffleAction,
  availableTags = [],
}: HomePageClientProps) {
  const [counterValue, setCounterValue] = useState(3);
  const [videos, setVideos] = useState<Video[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [resultCount, setResultCount] = useState<number | null>(null);
  const [showResults, setShowResults] = useState(false);
  const [discColors, setDiscColors] = useState<string[]>([]);
  const [isOneColumn, setIsOneColumn] = useState(true);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const revealTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag)
        ? prev.filter((t) => t !== tag)
        : [...prev, tag].slice(-5)
    );
  };

  const handleShuffle = useCallback(async () => {
    if (isLoading) return;
    if (revealTimer.current) clearTimeout(revealTimer.current);
    setShowResults(false);
    setVideos([]);
    setResultCount(null);
    setIsLoading(true);
    try {
      const data = await shuffleAction(counterValue, selectedTags);
      setIsLoading(false);
      setVideos(data);
      setResultCount(data.length);
      // give the gantry time to lock and the sleeves time to pop
      revealTimer.current = setTimeout(() => setShowResults(true), 1000);
    } catch (error) {
      console.error("Shuffle failed:", error);
      toast.error("Try again", { description: "Shuffle failed" });
      setIsLoading(false);
      setResultCount(null);
    }
  }, [counterValue, isLoading, selectedTags, shuffleAction]);

  const handleBack = () => {
    if (revealTimer.current) clearTimeout(revealTimer.current);
    setShowResults(false);
    setVideos([]);
    setResultCount(null);
  };

  // Space to shuffle, ArrowUp/ArrowDown to adjust count when not focused on a control
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "BUTTON" ||
          target.tagName === "A")
      ) {
        return;
      }
      if (e.code === "Space") {
        e.preventDefault();
        handleShuffle();
      } else if (e.key === "ArrowUp" || e.key === "+") {
        setCounterValue((v) => Math.min(10, v + 1));
      } else if (e.key === "ArrowDown" || e.key === "-") {
        setCounterValue((v) => Math.max(1, v - 1));
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleShuffle]);

  const hasResults = showResults && videos.length > 0;
  const isIdle = !isLoading && resultCount === null;

  // bring results into view smoothly only when they extend below the fold (e.g. mobile or >3 picks)
  useEffect(() => {
    if (!hasResults) return;
    const el = resultsRef.current;
    if (!el) return;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const t = setTimeout(() => {
      const rect = el.getBoundingClientRect();
      if (rect.bottom > window.innerHeight + 24) {
        el.scrollIntoView({
          behavior: reduced ? "auto" : "smooth",
          block: "nearest",
        });
      }
    }, 260);
    return () => clearTimeout(t);
  }, [hasResults]);

  return (
    <div
      className={
        hasResults
          ? "flex flex-col items-center w-full pt-3 pb-4"
          : "flex flex-col items-center justify-center w-full flex-1 py-4"
      }
    >
      <AnimatePresence>
        {isIdle && <Subtitles key="subtitles" onShuffle={handleShuffle} />}
      </AnimatePresence>

      {/* crate picker: all tags on one clean borderless line on desktop */}
      {availableTags.length > 0 && (
        <div
          className={
            hasResults
              ? "flex max-w-4xl flex-wrap items-center justify-center gap-2 mb-3.5"
              : "flex max-w-4xl flex-wrap items-center justify-center gap-2 mb-5"
          }
        >
          <CrateChip
            label="all crates"
            active={selectedTags.length === 0}
            onClick={() => setSelectedTags([])}
          />
          {availableTags.map((tag) => (
            <CrateChip
              key={tag}
              label={tag}
              active={selectedTags.includes(tag)}
              onClick={() => toggleTag(tag)}
            />
          ))}
        </div>
      )}

      {/* crate machine compresses cleanly when results arrive */}
      <motion.div
        layout
        className={
          hasResults
            ? "w-full max-w-[360px] flex flex-col items-center mb-7"
            : "w-full max-w-[440px] flex flex-col items-center"
        }
        transition={{ type: "spring", stiffness: 190, damping: 25 }}
      >
        <CrateMachine
          value={counterValue}
          onValueChange={setCounterValue}
          isShuffling={isLoading}
          resultCount={resultCount}
          compact={hasResults}
          onPicked={setDiscColors}
        />

        {/* primary action locked to the crate body width */}
        <div
          className={
            hasResults
              ? "mt-1.5 flex w-[248px] items-start justify-center gap-2.5"
              : "mt-2.5 flex w-[248px] items-start justify-center"
          }
        >
          <ShuffleButton
            onClick={handleShuffle}
            isLoading={isLoading}
            compact={hasResults}
            className="flex-1"
          />
          {hasResults && <BackButton onClick={handleBack} />}
        </div>
      </motion.div>

      {hasResults && (
        <div className="sm:hidden w-full flex justify-end mb-2">
          <DisplayToggle
            isOneColumn={isOneColumn}
            setIsOneColumn={setIsOneColumn}
          />
        </div>
      )}

      <AnimatePresence mode="wait">
        {hasResults && (
          <motion.section
            key="results"
            ref={resultsRef}
            className="w-full max-w-[820px] scroll-mt-12"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.2 } }}
          >
            <p className="mb-4 text-center text-xs font-extrabold uppercase tracking-[0.18em] text-subtle-foreground">
              {videos.length} {videos.length === 1 ? "pick" : "picks"} from the
              crate
            </p>
            <VideoGrid
              videos={videos}
              isOneColumn={isOneColumn}
              discColors={discColors}
            />
          </motion.section>
        )}
        {!isLoading && resultCount === 0 && (
          <motion.p
            key="no-results"
            className="mt-6 text-base text-muted-foreground font-bold text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { delay: 0.25, duration: 0.35 } }}
            exit={{ opacity: 0 }}
          >
            No records found in the crate. Adjust the tags or count and dig
            again!
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

const CrateChip = ({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) => (
  <button
    type="button"
    onClick={onClick}
    aria-pressed={active}
    className={
      active
        ? "rounded-full bg-olive px-[15px] py-2 text-sm font-extrabold leading-none text-foreground transition-colors duration-140 cursor-pointer"
        : "rounded-full bg-foreground/[0.06] px-[15px] py-2 text-sm font-extrabold leading-none text-muted-foreground transition-colors duration-140 hover:bg-foreground/[0.11] hover:text-foreground cursor-pointer"
    }
  >
    {label}
  </button>
);

const Subtitles = ({ onShuffle }: { onShuffle: () => void }) => {
  const springAnimation = {
    type: "spring" as const,
    stiffness: 170,
    damping: 24,
    mass: 1.8,
  };
  return (
    <motion.div
      className="flex flex-col gap-2.5 justify-center text-center mb-6 overflow-hidden"
      exit={{
        opacity: 0,
        height: 0,
        marginBottom: 0,
        transition: { duration: 0.3, ease: "easeInOut" },
      }}
    >
      <motion.h1
        className="text-xl sm:text-[28px] font-black tracking-[-0.02em] leading-[1.18] text-foreground"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={springAnimation}
      >
        Discover random tracks from curated YouTube playlists
      </motion.h1>
      <motion.p
        className="text-sm sm:text-base font-medium text-muted-foreground leading-[1.6]"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ ...springAnimation, delay: 0.15 }}
      >
        Hit{" "}
        <button
          type="button"
          onClick={onShuffle}
          className="inline-flex items-center align-baseline ml-0.5 px-2 py-[3px] rounded-[5px] bg-olive text-foreground font-black uppercase text-[0.76em] tracking-[0.06em] leading-none shadow-[0_2px_0_var(--color-olive-dark)] -translate-y-[1px] transition-all duration-100 hover:bg-olive-hover hover:translate-y-0 active:translate-y-[1px] active:shadow-none cursor-pointer"
        >
          SHUFFLE
        </button>
        , get inspired, sample, or just vibe
      </motion.p>
    </motion.div>
  );
};
