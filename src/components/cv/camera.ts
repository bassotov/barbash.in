import { scene } from "@/app/cv/scene";

/**
 * The camera over the desk. It writes its state to <html data-cv>, which the CSS reads:
 *
 *   opening → landing → read ⇄ moving ⇄ wide
 *
 * `opening` is the moment before the photo is ready, with the desk out of focus (desk.module.css, .veil). In `read`
 * nothing is transformed, so the print is as sharp as any web page.
 */
type Phase = "opening" | "landing" | "read" | "moving" | "wide";

/** Where a point p of the page lands: s * p + (x, y). Elements under the camera set their transform-origin to the page corner. */
type Pose = { s: number; x: number; y: number };

const SEEN_KEY = "cv-opening-seen";
/** Tells the server to send the page with its text in one piece from now on. Why: app/cv/page.tsx. */
export const SEEN_COOKIE = "cv-seen";
/** Longer than Craft may take (lib/cv.ts), shorter than the timer in FIRST_PAINT_SCRIPT. */
const TEXT_WAIT_MS = 4500;
const PHOTO_WAIT_MS = 1500;
const FADE_MS = 450;
const BEAT_MS = 400;
const DROP_MS = 2200;
const STEP_MS = 1500;
const SKIP_MS = 260;
/** The desk coming into focus once the photo is ready: how long, and from how much blur on screen. */
const FOCUS_MS = 650;
const FOCUS_BLUR = 12;
/** As long as the loading line takes to fade out (desk.module.css, .loading). */
const LINE_OUT_MS = 120;

/** What the opening says while it loads, for fun (desk.tsx): lines in a random order, one every `ms`. The first is
 * picked by the server (app/cv/page.tsx), so it shows before any script runs. The first `least` lines always play,
 * however fast the page loads; more come only while it is still loading. */
export const LOADING = {
  lines: [
    "Structuring achievements…",
    "Sprinkling with fancy words…",
    "Removing BS…",
    "Mentioning AI 28 times…",
    "Turning “helped” into “led”…",
    "Calling Excel “data science”…",
    "Adding a 2x2 matrix to the 2x2 matrix…",
    "Rounding 7% up to 40%…",
    "Deleting the third “strategic”…",
    "Shrinking the font to fit one page…",
    "Bolding every third word…",
    "Asking Claude to make it pop…",
    "Removing “passionate”…",
    "Leveraging synergies synergistically…",
  ],
  ms: 1200,
  least: 2,
};
const DROP_EASE = "cubic-bezier(0.5, 0, 0.14, 1)";
const STEP_EASE = "cubic-bezier(0.5, 0, 0.16, 1)";

export const PHONE = "(max-width: 759.98px)";
const REDUCED = "(prefers-reduced-motion: reduce)";

/** Picks the state before first paint. The timer is for a page whose JavaScript never arrives. */
export const FIRST_PAINT_SCRIPT = `try{let d=document.documentElement.dataset;d.cv=matchMedia("${REDUCED}").matches||sessionStorage.getItem("${SEEN_KEY}")?"read":"opening";setTimeout(()=>{if(d.cv=="opening")d.cv="read"},5000)}catch{}`;

function firstPhase(): Phase {
  try {
    return matchMedia(REDUCED).matches || sessionStorage.getItem(SEEN_KEY) ? "read" : "opening";
  } catch {
    return "read";
  }
}

const css = ({ s, x, y }: Pose) => `translate(${x}px, ${y}px) scale(${s})`;
const shifted = ({ s, x, y }: Pose, d: number): Pose => ({ s, x, y: y - s * d });
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** A straight drop: one point stays fixed, and the sheet grows by the same ratio each moment. */
function path(from: Pose, to: Pose, d = 0): Keyframe[] {
  const steps = 60;
  return Array.from({ length: steps + 1 }, (_, i) => {
    const s = from.s * (to.s / from.s) ** (i / steps);
    const t = Math.abs(to.s - from.s) < 1e-4 ? i / steps : (s - from.s) / (to.s - from.s);
    return { transform: css(shifted({ s, x: lerp(from.x, to.x, t), y: lerp(from.y, to.y, t) }, d)) };
  });
}

type Parts = {
  /** The photo with the print on it. */
  world: HTMLElement;
  /** The print. */
  sheet: HTMLElement;
  /** Phones: the long sheet with readable type. */
  long: HTMLElement;
  photo: HTMLImageElement;
  close: HTMLImageElement;
  /** A probe: as tall as the screen with Safari's bars away, and with a scrollbar. */
  screen: HTMLElement;
  bar: HTMLElement;
  onTarget: (wide: boolean) => void;
};

export function createCamera({ world, sheet, long, photo, close, screen, bar, onTarget }: Parts) {
  const { dataset } = document.documentElement;
  const life = new AbortController();
  const { signal } = life;

  let phase: Phase;
  let target: "read" | "wide" = "read";
  let running: Animation[] = [];
  let width = innerWidth;
  let skipOpening = () => {};

  // Zero where scrollbars float over the page, as on phones and most Macs.
  document.documentElement.style.setProperty("--scrollbar", `${screen.offsetWidth - screen.clientWidth}px`);

  document.cookie = `${SEEN_COOKIE}=1; path=/cv; SameSite=Lax`;

  const setPhase = (next: Phase) => {
    phase = next;
    dataset.cv = next;
  };
  const setTarget = (next: typeof target) => {
    target = next;
    onTarget(next === "wide");
  };
  const isPhone = () => matchMedia(PHONE).matches;

  /** The photo's place on the page at reading scale. Computed style ignores the camera's transform. */
  const frame = () => {
    const style = getComputedStyle(world);
    const [left, top, w, h] = [style.left, style.top, style.width, style.height].map(parseFloat);
    return { left, top, w, h };
  };

  const widePose = (): Pose => {
    const { left, top, w, h } = frame();
    const { paper } = scene;
    const vw = document.documentElement.clientWidth;
    const vh = screen.offsetHeight;
    const s = Math.max(vw / w, vh / h);
    const centred = (middle: number, size: number, view: number, cover: number) =>
      Math.min(0, Math.max(cover - s * size, view / 2 - s * size * middle));
    return {
      s,
      x: centred(paper.x + paper.w / 2, w, vw, vw) - s * left,
      y: centred(paper.y + paper.h / 2, h, innerHeight, vh) - s * top + scrollY,
    };
  };

  /**
   * On a phone the long sheet runs far past the photo, so the camera meets the photographed sheet at
   * the same relative height the reader had reached. Zero at the top of the page, and always on desktop.
   */
  const photoShift = () => {
    if (!isPhone()) return 0;
    const { top, h } = frame();
    const { paper } = scene;
    const room = document.documentElement.scrollHeight - innerHeight;
    const last = Math.max(0, Math.min(h, (paper.y + paper.h) * h + 60) - innerHeight);
    return scrollY - top - lerp(-top, last, room > 0 ? Math.min(1, scrollY / room) : 0);
  };

  const place = (pose: Pose | null) => {
    world.style.transform = pose ? css(pose) : "";
  };

  const showClose = () => {
    if (close.complete && close.naturalWidth > 1 && (phase === "read" || phase === "wide")) close.dataset.ready = "";
  };

  /** A photo that comes after the page is shown fades in over the blurred desk under it, instead of popping in. */
  const fadeInLate = () => {
    if (photo.complete) return;
    photo.style.opacity = "0";
    const show = () => {
      photo.style.opacity = "";
      photo.animate([{ opacity: 0 }, { opacity: 1 }], { duration: FADE_MS, easing: "ease-out" });
    };
    photo.addEventListener("load", () => photo.decode().then(show, show), { once: true, signal });
  };

  const settle = () => {
    place(target === "wide" ? widePose() : null);
    running.forEach((animation) => animation.cancel());
    running = [];
    setPhase(target);
    showClose();
  };

  const move = (to: typeof target, duration: number, easing: string) => {
    const d = photoShift();
    const reading: Pose = { s: 1, x: 0, y: d };
    const [from, end] = to === "wide" ? [reading, widePose()] : [widePose(), reading];
    const timing: KeyframeAnimationOptions = { duration, easing, fill: "both" };
    setTarget(to);
    const fade = (element: HTMLElement, start: number, stop: number, into: boolean) => {
      const [a, b] = into ? [0, 1] : [1, 0];
      return element.animate([{ opacity: a }, { opacity: a, offset: start }, { opacity: b, offset: stop }, { opacity: b }], {
        duration,
        fill: "both",
      });
    };
    running = [
      world.animate(path(from, end), timing),
      to === "wide" ? fade(bar, 0, 0.18, false) : fade(bar, 0.7, 0.95, true),
    ];
    if (isPhone()) {
      // The small print lifts off just before the large print settles, so the two never read as a double exposure.
      running.push(
        long.animate(path(from, end, d), timing),
        ...(to === "wide"
          ? [fade(long, 0, 0.34, false), fade(sheet, 0.24, 0.5, true)]
          : [fade(sheet, 0.5, 0.7, false), fade(long, 0.64, 0.94, true)]),
      );
    }
    running[0].onfinish = settle;
  };

  /** Plays what is left of the move in a moment, instead of cutting. */
  const hurry = () => {
    const [main] = running;
    if (!main) return;
    const left = Number(main.effect!.getTiming().duration) - Number(main.currentTime);
    if (left > SKIP_MS) running.forEach((animation) => animation.updatePlaybackRate(left / SKIP_MS));
  };

  /** On a first visit the text comes a moment after the page. */
  const printed = (paper: HTMLElement) =>
    new Promise<void>((resolve) => {
      const look = () => {
        if (!paper.querySelector("article")) return;
        watcher.disconnect();
        resolve();
      };
      const watcher = new MutationObserver(look);
      watcher.observe(paper, { childList: true });
      signal.addEventListener("abort", () => watcher.disconnect());
      look();
    });

  const open = async () => {
    setPhase("opening");
    scrollTo(0, 0);
    place(widePose());

    let skipped = false;
    const wakers = new Set<() => void>();
    const landed = new AbortController();
    skipOpening = () => {
      if (skipped) return;
      skipped = true;
      wakers.forEach((wake) => wake());
      hurry();
    };
    for (const type of ["pointerdown", "keydown", "wheel", "touchstart"]) {
      addEventListener(type, skipOpening, { passive: true, signal: landed.signal });
    }
    signal.addEventListener("abort", () => landed.abort());
    const pause = (ms: number) =>
      new Promise<void>((resolve) => {
        if (skipped) return resolve();
        wakers.add(resolve);
        setTimeout(resolve, ms);
      });

    await Promise.all([
      Promise.race([Promise.all([printed(sheet), printed(long)]), pause(TEXT_WAIT_MS)]),
      pause(LOADING.least * LOADING.ms),
    ]);
    if (signal.aborted) return;
    const ready = await Promise.race([
      photo.decode().then(
        () => true,
        () => false,
      ),
      pause(PHOTO_WAIT_MS).then(() => false),
    ]);
    if (signal.aborted) return;

    // No photo yet, or a reader in a hurry: show the page itself instead of zooming into an empty desk.
    if (!ready || skipped) {
      sessionStorage.setItem(SEEN_KEY, "1");
      landed.abort();
      settle();
      fadeInLate();
      for (const part of [world, bar]) {
        part.animate([{ opacity: 0 }, { opacity: 1 }], { duration: SKIP_MS, easing: "ease-out" });
      }
      return;
    }

    setPhase("landing");
    // The desk comes into focus: the photo fades in over the blurred one while its own blur runs out. The blur runs
    // straight down, as a slow tail under 1px would look soft to the end and then snap. The loading line fades out
    // first (desk.module.css), so its words never show through the CV.
    const focus = { delay: LINE_OUT_MS, fill: "backwards" } as const;
    world.animate([{ filter: `blur(${FOCUS_BLUR / widePose().s}px)` }, { filter: "blur(0px)" }], {
      ...focus,
      duration: FOCUS_MS,
    });
    world.animate([{ opacity: 0 }, { opacity: 1 }], { ...focus, duration: FOCUS_MS * 0.6, easing: "ease-out" });
    await pause(LINE_OUT_MS + FOCUS_MS + BEAT_MS);
    if (signal.aborted) return;
    sessionStorage.setItem(SEEN_KEY, "1");
    move("read", DROP_MS, DROP_EASE);
    running[0].addEventListener("finish", () => landed.abort());
    if (skipped) hurry();
  };

  const toggle = () => {
    if (phase === "opening" || phase === "landing") return skipOpening();
    const next = target === "wide" ? "read" : "wide";

    if (phase === "moving") {
      running.forEach((animation) => animation.reverse());
      setTarget(next);
    } else if (matchMedia(REDUCED).matches) {
      const cut = () => {
        setTarget(next);
        settle();
      };
      // Its default is the short cross-fade wanted here.
      if (document.startViewTransition) document.startViewTransition(cut);
      else cut();
    } else {
      setPhase("moving");
      move(next, STEP_MS, STEP_EASE);
    }
  };

  addEventListener("keydown", (e) => e.key === "Escape" && target === "wide" && toggle(), { signal });
  addEventListener(
    "resize",
    () => {
      const turned = innerWidth !== width;
      width = innerWidth;
      if (phase === "wide") place(widePose());
      else if (turned && running.length) settle();
    },
    { signal },
  );
  // iOS can still drag a page whose overflow is hidden. Two fingers may zoom.
  addEventListener("touchmove", (e) => phase !== "read" && e.touches.length === 1 && e.preventDefault(), {
    passive: false,
    signal,
  });

  const revealClose = () => close.decode().then(showClose, () => {});
  close.addEventListener("load", revealClose, { signal });

  if (dataset.cv !== "read" && firstPhase() === "opening") open();
  else {
    setPhase("read");
    fadeInLate();
  }
  if (close.complete) revealClose();

  return {
    toggle,
    destroy() {
      life.abort();
      running.forEach((animation) => animation.cancel());
      place(null);
      delete dataset.cv;
      document.documentElement.style.removeProperty("--scrollbar");
    },
  };
}
