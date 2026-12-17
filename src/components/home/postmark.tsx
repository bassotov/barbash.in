"use client";

import { useSyncExternalStore } from "react";
import css from "./say-hi.module.css";

const format = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/London",
  day: "2-digit",
  month: "short",
  year: "numeric",
});

/** "17 DEC 2026". Today in London, like a letter posted now. */
const today = () => {
  const part = Object.fromEntries(format.formatToParts(new Date()).map(({ type, value }) => [type, value]));
  return `${part.day} ${part.month.slice(0, 3).toUpperCase()} ${part.year}`;
};

const never = () => () => {};

/** The wavy lines that cancel a stamp, running off to the left of the ring. */
const waves = [-42, -21, 0, 21, 42].map((y) => {
  // Each line starts on the ring, so the outer ones start further in.
  const start = -Math.sqrt(90 ** 2 - y ** 2) - 3;
  return `M${start.toFixed(1)} ${y}q-9.5 -8.5 -19 0${"t-19 0".repeat(9)}`;
});

/** A postmark for the corner that is about mail. Decorative. */
export function Postmark() {
  // Blank on the server, because the page is static and a baked-in date would be wrong.
  const date = useSyncExternalStore(never, today, () => "");
  const [day, month, year] = date.split(" ");

  return (
    <svg className={css.postmark} viewBox="-310 -100 410 200" fill="none" aria-hidden>
      <defs>
        {/* Rubber on paper: edges wobble, and the ink is thin in patches and missing in specks. */}
        <filter id="postmark-ink" x="-310" y="-100" width="410" height="200" filterUnits="userSpaceOnUse">
          <feTurbulence type="fractalNoise" baseFrequency="0.35" numOctaves="2" seed="4" result="grit" />
          <feTurbulence type="fractalNoise" baseFrequency="0.022" numOctaves="2" seed="11" result="cloud" />
          <feDisplacementMap in="SourceGraphic" in2="grit" scale="1.6" result="rough" />
          <feColorMatrix in="grit" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -6 4.5" result="specks" />
          <feColorMatrix in="cloud" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  3 0 0 0 -0.62" result="patches" />
          <feComposite in="rough" in2="specks" operator="in" result="worn" />
          <feComposite in="worn" in2="patches" operator="in" />
        </filter>
        <path id="postmark-top" d="M-65.5 0A65.5 65.5 0 0 1 65.5 0" />
        <path id="postmark-bottom" d="M-76 0A76 76 0 0 0 76 0" />
      </defs>
      <g filter="url(#postmark-ink)">
        <g stroke="currentColor" strokeWidth="2">
          <circle r="90" />
          <circle r="54" strokeWidth="1.6" />
          {waves.map((d) => (
            <path key={d} d={d} strokeWidth="2.4" />
          ))}
        </g>
        <g fill="currentColor" fontWeight="500" textAnchor="middle">
          <text fontSize="15" letterSpacing="2">
            <textPath href="#postmark-top" startOffset="50%">
              ABOVE AVERAGE
            </textPath>
          </text>
          <text fontSize="15" letterSpacing="2.6">
            <textPath href="#postmark-bottom" startOffset="50%">
              LONDON
            </textPath>
          </text>
          <text y="-17" fontSize="15" letterSpacing="1">
            {month}
          </text>
          <text y="12" fontSize="35" letterSpacing="1">
            {day}
          </text>
          <text y="32" fontSize="15" letterSpacing="1">
            {year}
          </text>
        </g>
      </g>
    </svg>
  );
}
