import type { StaticImageData } from "next/image";
import fourByTen from "@/assets/previews/four-by-ten.webp";
import tenInARow from "@/assets/previews/ten-in-a-row.webp";

export type Video = {
  /** On YouTube. */
  href: string;
  /** A silent cut of it, in public/. */
  clip: string;
  /** The first frame of the clip. Its size is the clip's, twice what it is on the page. */
  poster: StaticImageData;
};

export const VIDEO_2025: Video = {
  href: "https://www.youtube.com/watch?v=k2_vdUDCmJc",
  clip: "/video/ten-in-a-row.mp4",
  poster: tenInARow,
};

export const VIDEO_2026: Video = {
  href: "https://www.youtube.com/watch?v=cBPtueBNMIY",
  clip: "/video/four-by-ten.mp4",
  poster: fourByTen,
};
