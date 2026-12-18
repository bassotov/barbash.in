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
  /** Whole desk, 8px wide, blurred and saved at 64px: inlined, so it shows while `wide` loads. */
  blur: "data:image/webp;base64,UklGRkwBAABXRUJQVlA4IEABAAAwDACdASpAACsAPjESh0KiIQ38c1QQAYJYwCuT5gEiPiGnAYiI/Fhj/AY+9WvuBjEPwWiuU/fSD6rUrhUkDK+vZARMw1f0b1DH9M5hYxOPnyOdH+hE2b8VZ6mJOtm8eTl6N1PdSOZMXFqAAP77GIjR6kvVzd0uzm+bvTH0Zmh0NKjOaL3X/x8f3/vOwMscptR7/k8J91PKmBX6SeLGft4i6+9nV+BJ3qcqPRV1GzHk8nb+6fHCx9B99n0EDHANXEOCl8yjWNKyixE2weaertUuEfGvW1jBhEZUX5XSOwLGZI98puoo54LpP+x5brZrkxBvBY5FFJH/xL3N8IEtFfKKD3OMvNAtdZ/bxB7wxzg8egmZ6kp+nGNgjfhRpUIJTEed+JwXL8pAqh06B8r4aDJ0zThp1wg4MHtZyNrK2pAAAA==",
  /** Whole desk, small enough for phone memory. */
  phone,
  /** The part you see while reading, at 2x. Its edges fade out, so it sits on top of `wide` without a seam. */
  close: { image: close, rect: { x: 0.210000, y: 0.140000, w: 0.580000, h: 0.740000 } },
};
