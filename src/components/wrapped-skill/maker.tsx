"use client";

import { ClipboardPaste, Download, ImageDown } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { CAMERA, LOOK_NAMES, PREVIEW, accentOf, make, paperOf, read, type Look, type Made } from "@/lib/wrapped-maker";
import css from "./maker.module.css";

/** The poster: as large as the skill's own, 1080×1350. */
const POSTER = { width: 864, height: 1080, scale: 1.25 };

const fileName = (name: string) => `${name.trim().toLowerCase().replace(/[^\p{L}\d]+/gu, "-") || "my"}-wrapped`;

/** To the share sheet where there is one and it takes files, which is how a phone saves a picture. Else a download. */
async function hand(file: File) {
  const phone = matchMedia("(hover: none) and (pointer: coarse)").matches;
  if (phone && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return;
    } catch (problem) {
      // They closed the sheet. Anything else: download it.
      if ((problem as Error).name === "AbortError") return;
    }
  }
  const link = Object.assign(document.createElement("a"), { href: URL.createObjectURL(file), download: file.name });
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
}

/** The page is put together from what was pasted, so it runs in a frame that belongs to nobody. */
const withEnd = (html: string, end: string) => html.replace("</body>", () => `${end}</body>`);

export function Maker() {
  const [text, setText] = useState("");
  const [board, setBoard] = useState<unknown>(null);
  const [change, setChange] = useState<Look>({});
  const [made, setMade] = useState<Made | null>(null);
  const [problem, setProblem] = useState("");
  const [height, setHeight] = useState(900);
  const [busy, setBusy] = useState<"page" | "picture" | null>(null);
  const [camera, setCamera] = useState("");
  const [copied, setCopied] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);
  const photo = useRef<HTMLIFrameElement>(null);
  const result = useRef<HTMLDivElement>(null);

  const take = useCallback((pasted: string) => {
    setText(pasted);
    setCopied(false);
    if (!pasted.trim()) return setProblem("");
    try {
      setBoard(read(pasted));
      setChange({});
      setProblem("");
    } catch (wrong) {
      setBoard(null);
      setMade(null);
      setProblem((wrong as Error).message);
    }
  }, []);

  useEffect(() => {
    if (!board) return;
    let late = false;
    make(board, change).then(
      (now) => {
        if (late) return;
        setMade(now);
        setProblem("");
      },
      (wrong: Error) => {
        if (late) return;
        setMade(null);
        setProblem(wrong.message);
      },
    );
    return () => {
      late = true;
    };
  }, [board, change]);

  // The first time there is something to see, go there.
  const there = Boolean(made);
  useEffect(() => {
    if (there) result.current?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  }, [there]);

  const name = made?.name ?? "";
  useEffect(() => {
    const hear = async ({ source, data }: MessageEvent) => {
      if (source === frame.current?.contentWindow && data?.wrapped === "height") setHeight(Math.min(20_000, Number(data.height) || 900));
      if (source !== photo.current?.contentWindow || data?.wrapped !== "picture") return;
      setCamera("");
      setBusy(null);
      if (!data.picture) return setProblem("This browser can’t make the picture. A screenshot works, or open the page on a computer.");
      const blob = await (await fetch(data.picture)).blob();
      hand(new File([blob], `${fileName(name)}.png`, { type: "image/png" }));
    };
    addEventListener("message", hear);
    return () => removeEventListener("message", hear);
  }, [name]);

  const paste = async () => {
    try {
      take(await navigator.clipboard.readText());
    } catch {
      setProblem("Your browser wants you to paste by hand: press and hold in the box, then Paste.");
    }
  };
  const example = async () => take(await (await fetch("/wrapped-skill/make/example.json")).text());
  const download = () => made && hand(new File([made.html], `${fileName(name)}.html`, { type: "text/html" }));
  const picture = async () => {
    setBusy("picture");
    const { html } = await make(board, change, "poster");
    setCamera(withEnd(html, CAMERA(POSTER.width, POSTER.height, POSTER.scale)));
  };
  const forAI = made?.errors.length ? `${made.errors.join("\n")}\nPlease fix this and write the whole board again.` : `${problem}\nPlease write the whole board again.`;
  const copy = async () => {
    await navigator.clipboard.writeText(forAI).catch(() => {});
    setCopied(true);
  };
  const wrong = problem ? [problem] : (made?.errors ?? []);
  const shown = change.id ?? made?.look.id ?? made?.look.from;

  return (
    <>
      <div className={css.paste}>
        <button type="button" className={css.main} onClick={paste}>
          <ClipboardPaste aria-hidden />
          Paste my year
        </button>
        <button type="button" className={css.quiet} onClick={example}>
          or try it with an invented one
        </button>
        <textarea
          aria-label="What your AI wrote"
          placeholder={'{ "year": 2026, "name": … }'}
          rows={made ? 2 : 5}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          value={text}
          onChange={(event) => take(event.target.value)}
        />
      </div>

      <div role="status">
        {wrong.length > 0 && (
          <div className={css.wrong}>
            {made && <b>{made.errors.length === 1 ? "One thing is left out" : `${made.errors.length} things are left out`}</b>}
            <ul>
              {wrong.map((one) => (
                <li key={one}>{one}</li>
              ))}
            </ul>
            <button type="button" className={css.quiet} onClick={copy}>
              {copied ? "Copied. Send it to your AI" : "Copy this for your AI"}
            </button>
          </div>
        )}
      </div>

      {made && (
        <div ref={result} className={css.result}>
          <div className={css.looks} role="group" aria-label="Look">
            {LOOK_NAMES.map((id) => (
              <button
                key={id}
                type="button"
                aria-pressed={id === shown}
                style={{ "--paper-of": paperOf(id), "--accent-of": accentOf(id) } as CSSProperties}
                onClick={() => setChange({ id })}
              >
                <i aria-hidden />
                {id}
              </button>
            ))}
            <label>
              <input type="color" value={made.look.accent ?? accentOf("ember")} onChange={(event) => setChange((now) => ({ ...now, accent: event.target.value }))} />
              your colour
            </label>
          </div>
          <div className={css.take}>
            <button type="button" className={css.main} onClick={download}>
              <Download aria-hidden />
              Save the page
            </button>
            <button type="button" className={css.second} onClick={picture} disabled={busy === "picture"}>
              <ImageDown aria-hidden />
              {busy === "picture" ? "One moment" : "Save a picture"}
            </button>
          </div>
          <iframe
            ref={frame}
            className={css.page}
            title={`${made.name}’s year`}
            sandbox="allow-scripts allow-popups"
            srcDoc={withEnd(made.html, PREVIEW)}
            style={{ height }}
          />
        </div>
      )}
      {camera && (
        <iframe ref={photo} className={css.camera} aria-hidden tabIndex={-1} title="" sandbox="allow-scripts" srcDoc={camera} style={{ width: POSTER.width, height: POSTER.height }} />
      )}
    </>
  );
}
