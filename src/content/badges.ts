/**
 * Certificates that sit as grey stamps on the CV, under the date of the current role. Unlike the CV's text they are
 * not in Craft, because each needs its badge redrawn in one colour: src/assets/badges/<file>, a square SVG made of
 * <path d> only (the PDF reads the paths from it).
 */
export type Badge = {
  name: string;
  issuer: string;
  href: string;
  file: "claude-certified-architect.svg" | "bcg-ai-fluency.svg";
  /** The last day it is valid. The badge leaves the CV by itself after that. */
  expires?: string;
};

const BADGES: Badge[] = [
  {
    name: "Claude Certified Architect – Foundations",
    issuer: "Anthropic",
    href: "https://www.credly.com/badges/0b4ab564-6082-48b6-99b3-42155a664ca3/public_url",
    file: "claude-certified-architect.svg",
    expires: "2027-12-22",
  },
  {
    name: "AI Fluency Ladder: AI Multiplier",
    issuer: "BCG",
    href: "https://www.credly.com/badges/b7666e65-675b-4081-8761-0310d4c96e28",
    file: "bcg-ai-fluency.svg",
  },
];

export function validBadges(today = new Date().toISOString().slice(0, 10)): Badge[] {
  return BADGES.filter(({ expires }) => !expires || today <= expires);
}
