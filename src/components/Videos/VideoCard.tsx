import Video from "@/types/video";
import clsx from "clsx";
import Image from "next/image";
import { motion } from "motion/react";
import { useState } from "react";

interface VideoCardProps {
  video: Video;
  className?: string;
  index?: number;
  discColor?: string;
}

function formatMeta(video: Video): string | null {
  const year = video.publishedAt
    ? new Date(video.publishedAt).getFullYear()
    : NaN;
  const validYear = Number.isFinite(year) && year > 1900 ? String(year) : null;
  if (video.channelTitle && validYear) {
    return `${video.channelTitle} · ${validYear}`;
  }
  return video.channelTitle || validYear;
}

export default function VideoCard({
  video,
  className,
  index = 0,
  discColor,
}: VideoCardProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const meta = formatMeta(video);

  return (
    <motion.a
      href={video.url}
      target="_blank"
      rel="noopener noreferrer"
      className={clsx("group flex flex-col gap-2.5 text-left", className)}
      initial={{ opacity: 0, y: 20, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        delay: index * 0.06,
        type: "spring",
        stiffness: 240,
        damping: 22,
      }}
    >
      <div className="relative w-full aspect-square overflow-hidden rounded-[8px] bg-secondary transition-transform duration-200 ease-out group-hover:-translate-y-[3px]">
        <Image
          src={
            imgFailed
              ? "/placeholder.jpg"
              : video.thumbnail?.url || "/placeholder.jpg"
          }
          alt={`Thumbnail for ${video.title}`}
          fill
          className="object-cover"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          onError={() => setImgFailed(true)}
        />

        {/* vinyl reveal: the picked record spins up, then fades into the thumbnail */}
        {discColor && (
          <motion.div
            className="pointer-events-none absolute inset-0 z-10 grid place-items-center bg-secondary"
            initial={{ opacity: 1 }}
            animate={{ opacity: 0 }}
            transition={{ delay: index * 0.06 + 0.5, duration: 0.35 }}
          >
            <motion.div
              className="rounded-full"
              style={{
                width: "62%",
                height: "62%",
                background: `radial-gradient(circle, ${discColor} 0% 31%, #141413 32% 100%)`,
              }}
              initial={{ rotate: 0, scale: 0.7 }}
              animate={{ rotate: 360, scale: 1.1 }}
              transition={{
                delay: index * 0.06,
                duration: 0.65,
                ease: "easeOut",
              }}
            />
          </motion.div>
        )}
      </div>

      <div className="flex flex-col gap-0.5">
        <h3
          className="text-sm font-extrabold leading-[1.3] text-foreground line-clamp-2 group-hover:text-foreground"
          title={video.title}
        >
          {video.title}
        </h3>
        {meta && (
          <p className="text-xs font-semibold text-subtle-foreground truncate">
            {meta}
          </p>
        )}
      </div>
    </motion.a>
  );
}
