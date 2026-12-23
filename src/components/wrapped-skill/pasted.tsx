import { X } from "lucide-react";
import { useEffect, useRef, type CSSProperties } from "react";
import css from "./pasted.module.css";

/** In the order of Sōka's "Copy for AI" toast, with its marks (its ai-chats.tsx). */
const CHATS = [
  { id: "chatgpt", name: "ChatGPT", href: "https://chatgpt.com/" },
  { id: "claude", name: "Claude", href: "https://claude.ai/new" },
  { id: "gemini", name: "Gemini", href: "https://gemini.google.com/app" },
  { id: "grok", name: "Grok", href: "https://grok.com/" },
  { id: "muse", name: "Muse", href: "https://www.meta.ai/" },
];

/** The prompt is copied, and there is one thing left to do. The marks stand where their names would, and open each chat. */
export function Pasted() {
  const words = useRef<HTMLHeadingElement>(null);
  // Read out as it appears, and the next Tab is the first chat.
  useEffect(() => words.current?.focus(), []);
  return (
    <main className={css.pasted}>
      <a className={css.back} href="#make" aria-label="Back to my answers">
        <X aria-hidden />
      </a>
      <h1 ref={words} tabIndex={-1}>
        Copied.
        <br />
        Now paste it into{" "}
        <span className={css.chats}>
          {CHATS.map(({ id, name, href }, i) => (
            <a key={id} href={href} target="_blank" rel="noreferrer" aria-label={name} title={name} style={{ "--i": i } as CSSProperties}>
              {/* eslint-disable-next-line @next/next/no-img-element -- two to six kilobytes each */}
              <img src={`/wrapped-skill/chats/${id}.webp`} alt="" />
            </a>
          ))}
        </span>
      </h1>
    </main>
  );
}
