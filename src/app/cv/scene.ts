import close from "@/assets/cv-desk-close.avif";
import phone from "@/assets/cv-desk-phone.avif";
import wide from "@/assets/cv-desk-wide.avif";

/** Generated together with the photos (how: docs/architecture.md). All rects are fractions of the whole desk photo (3:2). */
export const scene = {
  aspect: 1.500000,
  /** The blank A4 sheet in the photo: exactly upright, exactly 210:297. */
  paper: { x: 0.368047, y: 0.220050, w: 0.263945, h: 0.559940 },
  /** Whole desk. */
  wide,
  /** Whole desk, small enough for phone memory. */
  phone,
  /** The part you see while reading, at 2x. Its edges fade out, so it sits on top of `wide` without a seam. */
  close: { image: close, rect: { x: 0.210000, y: 0.140000, w: 0.580000, h: 0.740000 } },
};
