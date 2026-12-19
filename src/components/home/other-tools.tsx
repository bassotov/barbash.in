"use client";

import { ChevronDown, Puzzle } from "lucide-react";
import { clsx } from "clsx";
import { type ReactNode, useId, useState } from "react";
import css from "@/app/home.module.css";

export type Tool = {
  name: string;
  what: string;
  href: string;
  /** The picture shown above the list, made on the server (page.tsx) so the image code stays there. */
  shot: ReactNode;
};

/** Wide screens open the list beside the row on hover, with a picture of the tool you point at above it. Everywhere
    else a tap unfolds the list below, without pictures. */
export function OtherTools({ tools }: { tools: Tool[] }) {
  const [open, setOpen] = useState(false);
  // The tool whose picture shows. It stays on the last one pointed at, so the picture never jumps as the pointer leaves.
  const [shown, setShown] = useState(0);
  const id = useId();

  return (
    <li className={css.item}>
      <button
        type="button"
        className={css.row}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((value) => !value)}
      >
        <span className={clsx(css.icon, css.tile)} aria-hidden>
          <Puzzle />
        </span>
        <span className={css.text}>
          <span className={css.name}>Other tools</span>
        </span>
        <ChevronDown className={css.chevron} aria-hidden />
      </button>
      <div id={id} className={clsx(css.tools, open && css.toolsOpen)}>
        <div className={css.toolsCard}>
          <div className={css.shots} aria-hidden>
            {tools.map((tool, i) => (
              <span key={tool.name} className={clsx(i === shown && css.shown)}>
                {tool.shot}
              </span>
            ))}
          </div>
          <ul>
            {tools.map((tool, i) => (
              <li key={tool.name}>
                <a
                  href={tool.href}
                  target="_blank"
                  rel="noreferrer"
                  className={clsx(i === shown && css.shown)}
                  onPointerEnter={() => setShown(i)}
                  onFocus={() => setShown(i)}
                >
                  <span className={css.name}>{tool.name}</span>
                  <span>{tool.what}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </li>
  );
}
