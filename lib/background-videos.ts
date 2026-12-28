export interface BackgroundVideoItem {
  /** Public URL path (e.g. "/videos/reel-1.mp4") */
  src: string;
  /** Optional MIME type override (e.g. "video/mp4", "video/webm") */
  type?: string;
}

/**
 * Default opacity for the background video layer (0–1).
 * Kept subtle so foreground typography retains high contrast.
 */
export const BACKGROUND_VIDEO_OPACITY = 0.22;
export const BACKGROUND_VIDEO_LIGHT_OPACITY = 0.14;

/**
 * Pool of silent looping background videos displayed sitewide.
 * One video is chosen at random on each page visit.
 */
export const BACKGROUND_VIDEOS: readonly BackgroundVideoItem[] = [
  { src: "/videos/bg-brazzy-17.mp4", type: "video/mp4" },
  { src: "/videos/bg-brazzy-9b.mp4", type: "video/mp4" },
  { src: "/videos/bg-signs-11.mp4", type: "video/mp4" },
  { src: "/videos/bg-signs-14.mp4", type: "video/mp4" },
];
