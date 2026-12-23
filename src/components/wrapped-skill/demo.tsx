"use client";

import { useTheme } from "next-themes";
import { useEffect, useRef, useState } from "react";
import rules from "@/content/wrapped-rules.json";
import { make } from "@/lib/wrapped-maker";
import { demoOf, lookOf, type Answers } from "@/lib/wrapped-prompt";
import css from "./demo.module.css";

/** The board is drawn as on a computer and then made as small as the room for it, so a phone shows more than one tile. */
const WIDTH = 720;

/** Added to the page in the frame: says how high it is and where its tiles are, once it is drawn. */
const REPORT = `<script type="module">
const wait = setInterval(() => {
  if (!("ready" in document.documentElement.dataset)) return;
  clearInterval(wait);
  const tiles = [...document.querySelectorAll(".tile")].map((tile) => tile.getBoundingClientRect().top);
  parent.postMessage({ wrapped: "drawn", height: Math.ceil(document.querySelector(".column").getBoundingClientRect().height), tiles }, "*");
}, 30);
</script>`;

/** `ids` are the tiles in their order. `height` is 0 until it is drawn. */
type Frame = { id: number; html: string; ids: string[]; height: number };

/**
 * The skill's own page with invented numbers and what was chosen so far. Every change draws a new page over the old one
 * and shows it when it is ready, so nothing flashes. It runs in a frame that belongs to nobody, as on /wrapped-skill/make.
 */
export function Demo({ answers }: { answers: Answers }) {
  const { resolvedTheme } = useTheme();
  const [frames, setFrames] = useState<Frame[]>([]);
  const [scale, setScale] = useState(1);
  const room = useRef<HTMLDivElement>(null);
  const nodes = useRef(new Map<number, HTMLIFrameElement>());
  const count = useRef(0);
  /** The tiles of the board before this one, to find what is new. */
  const before = useRef<string[] | null>(null);

  const wanted = JSON.stringify({ ...demoOf(answers), look: lookOf(answers), night: resolvedTheme === "dark" });

  useEffect(() => {
    let late = false;
    const { board, ids, look, night } = JSON.parse(wanted);
    // Not for every letter of a name.
    const timer = setTimeout(async () => {
      const always = (rules.looks as Record<string, { theme?: string }>)[look.id].theme;
      const { html } = await make(board, { ...look, theme: always ?? (night ? "dark" : "light") });
      if (late) return;
      const page = html.replace("location.search", '"?still"').replace("</body>", () => `${REPORT}</body>`);
      setFrames((now) => [...now.filter(({ height }) => height), { id: ++count.current, html: page, ids, height: 0 }]);
    }, 150);
    return () => {
      late = true;
      clearTimeout(timer);
    };
  }, [wanted]);

  useEffect(() => {
    const show = (top: number) => {
      const box = room.current;
      box?.scrollTo({
        top: top * (box.clientWidth / WIDTH) - box.clientHeight * 0.2,
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      });
    };
    const hear = ({ source, data }: MessageEvent) => {
      if (data?.wrapped !== "drawn") return;
      const [id, node] = [...nodes.current].find(([, { contentWindow }]) => contentWindow === source) ?? [];
      if (!id || !node) return;
      setFrames((now) => now.map((frame) => (frame.id === id ? { ...frame, height: Number(data.height) || 900 } : frame)));
      const ids: string[] = JSON.parse(node.dataset.ids!);
      const old = before.current;
      before.current = ids;
      // What was just added comes into view. The first board starts at its top.
      const added = old ? ids.findIndex((one) => !one.startsWith("+") && !old.includes(one)) : -1;
      if (added >= 0) requestAnimationFrame(() => show(data.tiles[added]));
    };
    addEventListener("message", hear);
    return () => removeEventListener("message", hear);
  }, []);

  // The one that was there goes once the new one has faded in over it.
  const shown = frames.findLast(({ height }) => height);
  const last = shown?.id ?? 0;
  useEffect(() => {
    const timer = setTimeout(() => setFrames((now) => now.filter(({ id }) => id >= last)), 300);
    return () => clearTimeout(timer);
  }, [last]);

  useEffect(() => {
    const watch = new ResizeObserver(([{ contentRect }]) => setScale(contentRect.width / WIDTH));
    watch.observe(room.current!);
    return () => watch.disconnect();
  }, []);

  return (
    <div ref={room} className={css.demo} role="region" aria-label="A board with invented numbers, to show what you choose" tabIndex={0}>
      <div className={css.sheet} style={{ height: (shown?.height ?? 0) * scale }}>
        {frames.map(({ id, html, ids, height }) => (
          <iframe
            key={id}
            ref={(node) => {
              if (node) nodes.current.set(id, node);
              return () => void nodes.current.delete(id);
            }}
            title="The board"
            tabIndex={-1}
            sandbox="allow-scripts"
            srcDoc={html}
            data-ids={JSON.stringify(ids)}
            data-ready={height > 0 || undefined}
            style={{ width: WIDTH, height: `max(${height || 900}px, ${100 / scale}cqh)`, scale }}
          />
        ))}
      </div>
    </div>
  );
}
