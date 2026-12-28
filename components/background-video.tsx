"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import {
  BACKGROUND_VIDEO_LIGHT_OPACITY,
  BACKGROUND_VIDEO_OPACITY,
  type BackgroundVideoItem,
} from "@/lib/background-videos";

const STORAGE_KEY = "osati_bg_video_last_src";

interface BackgroundVideoProps {
  videos: readonly BackgroundVideoItem[];
  opacity?: number;
  lightOpacity?: number;
}

function pickRandomVideo(
  videos: readonly BackgroundVideoItem[],
  previousSrc: string | null
): BackgroundVideoItem {
  if (videos.length === 1) return videos[0];

  const candidates = previousSrc
    ? videos.filter((v) => v.src !== previousSrc)
    : videos;
  const pool = candidates.length > 0 ? candidates : videos;
  return pool[Math.floor(Math.random() * pool.length)];
}

export function BackgroundVideo({
  videos,
  opacity = BACKGROUND_VIDEO_OPACITY,
  lightOpacity = BACKGROUND_VIDEO_LIGHT_OPACITY,
}: BackgroundVideoProps) {
  const { resolvedTheme } = useTheme();
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const [mounted, setMounted] = React.useState(false);
  const [selectedVideo, setSelectedVideo] =
    React.useState<BackgroundVideoItem | null>(null);
  const [isReady, setIsReady] = React.useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);

    if (typeof window !== "undefined") {
      const media = window.matchMedia("(prefers-reduced-motion: reduce)");
      setPrefersReducedMotion(media.matches);
      const onChange = (event: MediaQueryListEvent) =>
        setPrefersReducedMotion(event.matches);
      media.addEventListener("change", onChange);

      if (videos.length > 0) {
        let previousSrc: string | null = null;
        try {
          previousSrc = sessionStorage.getItem(STORAGE_KEY);
        } catch {
          // Ignore storage errors (e.g. private browsing)
        }

        const chosen = pickRandomVideo(videos, previousSrc);
        setSelectedVideo(chosen);

        try {
          sessionStorage.setItem(STORAGE_KEY, chosen.src);
        } catch {
          // Ignore storage errors
        }
      }

      return () => media.removeEventListener("change", onChange);
    }
  }, [videos]);

  const isDark = !mounted || resolvedTheme !== "light";
  const targetOpacity = isDark ? opacity : lightOpacity;

  React.useEffect(() => {
    const el = videoRef.current;
    if (!el || prefersReducedMotion || !selectedVideo) return;

    el.muted = true;
    el.defaultMuted = true;
    el.volume = 0;

    const playPromise = el.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {
        // Autoplay may be blocked by strict browser policies; ignore silently.
      });
    }
  }, [prefersReducedMotion, selectedVideo]);

  if (!videos.length || prefersReducedMotion) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 -z-10 pointer-events-none overflow-hidden bg-white dark:bg-black transition-colors duration-300"
    >
      {selectedVideo && (
        <video
          ref={videoRef}
          key={selectedVideo.src}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          disablePictureInPicture
          disableRemotePlayback
          onLoadedData={() => setIsReady(true)}
          onCanPlay={() => setIsReady(true)}
          className="h-full w-full object-cover transition-opacity duration-700 ease-out"
          style={{ opacity: isReady ? targetOpacity : 0 }}
        >
          <source src={selectedVideo.src} type={selectedVideo.type} />
        </video>
      )}

      {/* Theme-aware vignette scrim to preserve WCAG contrast across all edges */}
      <div
        className="absolute inset-0 transition-opacity duration-300"
        style={{
          background: isDark
            ? "radial-gradient(ellipse at center, rgba(0,0,0,0.15) 0%, rgba(0,0,0,0.55) 75%, rgba(0,0,0,0.8) 100%)"
            : "radial-gradient(ellipse at center, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.68) 75%, rgba(255,255,255,0.9) 100%)",
        }}
      />
    </div>
  );
}
