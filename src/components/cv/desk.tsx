"use client";

import { clsx } from "clsx";
import { Footprints, Glasses } from "lucide-react";
import {
  type CSSProperties,
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { scene } from "@/app/cv/scene";
import { createCamera, FIRST_PAINT_SCRIPT, LOADING, PHONE } from "./camera";
import css from "./desk.module.css";
import { fitToSheet } from "./fit";
import { Lens } from "./lens";
import { InlineScript } from "@/components/inline-script";

const { paper, close } = scene;
const percent = (fraction: number) => `${fraction * 100}%`;

const geometry = {
  "--aspect": scene.aspect,
  "--px": paper.x,
  "--py": paper.y,
  "--pw": paper.w,
  "--ph": paper.h,
  "--phone-photo": `url("${scene.phone.src}")`,
  "--blur": `url("${scene.blur}")`,
} as CSSProperties;

const closeRect: CSSProperties = {
  left: percent(close.rect.x),
  top: percent(close.rect.y),
  width: percent(close.rect.w),
  height: percent(close.rect.h),
};

/** What phones load instead of the close-up. */
const NOTHING = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";

const subscribePhone = (onChange: () => void) => {
  const query = matchMedia(PHONE);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};

const never = () => () => {};
/** Chromium only. Not a feature query, because WebKit also claims to support an SVG filter here. */
const bendsBackdrop = () => "userAgentData" in navigator;

const longest = LOADING.lines.reduce((a, b) => (b.length > a.length ? b : a));

/** The opening's loading lines. Each shimmers while it holds, then rises out as the next, picked at random, rises in. */
function Loading({ className, first }: { className: string; first: number }) {
  const [said, setSaid] = useState([LOADING.lines[first] ?? LOADING.lines[0]]);
  useEffect(() => {
    // Never one of the last dozen, so a long wait goes round the whole list before any line comes again.
    const left = LOADING.lines.filter((line) => !said.slice(1 - LOADING.lines.length).includes(line));
    const next = setTimeout(() => setSaid([...said, left[Math.floor(Math.random() * left.length)]]), LOADING.ms);
    return () => clearTimeout(next);
  }, [said]);

  const line = (i: number, out?: boolean) => (
    <span key={i} className={clsx(css.line, out && css.out)} data-text={said[i]}>
      {said[i]}
    </span>
  );
  const at = said.length - 1;
  return (
    <span className={clsx(css.loading, className)}>
      {/* As wide as the longest line, so the box never changes size as they swap. */}
      <span className={css.sizer}>{longest}</span>
      {at > 0 && line(at - 1, true)}
      {line(at)}
    </span>
  );
}

type Props = {
  /** What lies in the glass bar. */
  bar: ReactNode;
  /** The CV laid out for the A4 sheet in the photo. */
  print: ReactNode;
  /** The CV laid out for a phone. */
  flow: ReactNode;
  sansClass: string;
  /** Which of the loading lines comes first (camera.ts, LOADING). */
  firstLine: number;
};

/** Pasha's desk from above, with the CV printed on the sheet in the photo. */
export function Desk({ bar, print, flow, sansClass, firstLine }: Props) {
  const world = useRef<HTMLDivElement>(null);
  const long = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const photo = useRef<HTMLImageElement>(null);
  const closeUp = useRef<HTMLImageElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const pill = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);
  const camera = useRef<ReturnType<typeof createCamera>>(null);

  const [wide, setWide] = useState(false);
  const phone = useSyncExternalStore(
    subscribePhone,
    () => matchMedia(PHONE).matches,
    () => false,
  );

  const lens = useSyncExternalStore(never, bendsBackdrop, () => false);

  useLayoutEffect(() => {
    const current = createCamera({
      world: world.current!,
      sheet: sheet.current!,
      long: long.current!,
      photo: photo.current!,
      close: closeUp.current!,
      screen: screen.current!,
      bar: header.current!,
      onTarget: setWide,
    });
    camera.current = current;
    return current.destroy;
  }, []);

  useLayoutEffect(() => {
    const fit = () => sheet.current && fitToSheet(sheet.current);
    fit();
    document.fonts.ready.then(fit);
    addEventListener("resize", fit);
    // The text may come after the sheet.
    const watcher = new MutationObserver(fit);
    watcher.observe(sheet.current!, { childList: true });
    return () => {
      removeEventListener("resize", fit);
      watcher.disconnect();
    };
  }, []);

  const Icon = wide ? Glasses : Footprints;

  return (
    <div className={css.scene} style={geometry}>
      <InlineScript html={FIRST_PAINT_SCRIPT} />
      <div className={css.veil} aria-hidden>
        <Loading className={sansClass} first={firstLine} />
      </div>
      <header ref={header} className={clsx(css.bar, sansClass)} data-lens={lens || undefined}>
        {bar}
      </header>
      {lens && <Lens />}
      <div className={css.room}>
        <main className={css.stage}>
          <div ref={world} className={css.world}>
            <picture>
              <source media={PHONE} srcSet={scene.phone.src} />
              <img ref={photo} className={css.photo} src={scene.wide.src} alt="" fetchPriority="high" />
            </picture>
            <picture>
              <source media={PHONE} srcSet={NOTHING} />
              {/* Low, so it does not compete with the photo the opening waits for. */}
              <img
                ref={closeUp}
                className={css.close}
                style={closeRect}
                src={close.image.src}
                alt=""
                fetchPriority="low"
              />
            </picture>
            <div
              ref={sheet}
              className={css.sheet}
              inert={wide}
              aria-hidden={phone || undefined}
              suppressHydrationWarning
            >
              {print}
            </div>
            <InlineScript
              html={`{let s=document.currentScript.previousElementSibling,f=${fitToSheet};f(s);new MutationObserver(()=>f(s)).observe(s,{childList:true})}`}
            />
            <button
              type="button"
              className={css.target}
              aria-label="Read the CV"
              onClick={() => {
                camera.current?.toggle();
                pill.current?.focus({ preventScroll: true });
              }}
            />
          </div>

          <div ref={long} className={css.long} inert={wide}>
            <div className={css.longDesk} aria-hidden>
              {Array.from({ length: 16 }, (_, i) => (
                <i key={i} />
              ))}
            </div>
            <div className={css.longPaper} aria-hidden />
            {flow}
          </div>
        </main>
      </div>
      <button type="button" ref={pill} className={clsx(css.pill, sansClass)} onClick={() => camera.current?.toggle()}>
        <Icon aria-hidden />
        {wide ? "Read the CV" : "Step back"}
      </button>
      <div ref={screen} className={css.screen} aria-hidden />
    </div>
  );
}
