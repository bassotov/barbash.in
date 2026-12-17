"use client";

import { ChevronDown, Puzzle } from "lucide-react";
import { useId, useState } from "react";
import { cn } from "@/lib/utils";
import css from "@/app/home.module.css";

const tools = [
  {
    name: "Workout Timer",
    what: "Your text AI workouts, but engaging",
    href: "https://workout-timer-wine.vercel.app/",
  },
  { name: "Deck", what: "PPTX for your agent", href: "https://github.com/bassotov/deck" },
  {
    name: "Contacts Cleanup",
    what: "Sort out your contacts junkyard",
    href: "https://github.com/bassotov/skills/tree/master/contacts-cleanup",
  },
];

/** Wide screens open the list beside the row on hover. Everywhere else a tap unfolds it below. */
export function OtherTools() {
  const [open, setOpen] = useState(false);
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
        <span className={cn(css.icon, css.tile)} aria-hidden>
          <Puzzle />
        </span>
        <span className={css.text}>
          <span className={css.name}>Other tools</span>
          <span className={css.what}>Workouts, decks, contacts</span>
        </span>
        <ChevronDown className={css.chevron} aria-hidden />
      </button>
      <div id={id} className={cn(css.tools, open && css.toolsOpen)}>
        <ul>
          {tools.map((tool) => (
            <li key={tool.name}>
              <a href={tool.href} target="_blank" rel="noreferrer">
                <span className={css.name}>{tool.name}</span>
                <span>{tool.what}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </li>
  );
}
