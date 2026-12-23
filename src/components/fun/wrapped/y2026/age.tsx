"use client";

import { memo, useEffect, useRef, useState } from "react";
import { whoopAge } from "@/content/wrapped-2026";
import { Age as Years } from "../age";
import { Details } from "./age-details";
import css from "./age.module.css";

/** The years in dots, as in 2025. Pointing at them shows what each habit adds or takes off, on a card beside the page
 *  or, where there is no room for that, over the board. */
export const Age = memo(function Age() {
  const tile = useRef<HTMLDivElement>(null);
  // A press, by finger or key, keeps the card until the next one. The mouse only while it is there.
  const [open, setOpen] = useState<"point" | "press" | null>(null);
  const [needed, setNeeded] = useState(false);
  const [above, setAbove] = useState(false);

  const show = (by: "point" | "press") => {
    const { top, bottom } = tile.current!.getBoundingClientRect();
    setAbove(top > innerHeight - bottom);
    setNeeded(true);
    setOpen(by);
  };
  const hide = () => setOpen(null);

  useEffect(() => {
    if (!open) return;
    // When the finger comes up, not when it goes down: it may be there to scroll, and then this never fires.
    const release = (event: PointerEvent) => {
      if (!tile.current?.contains(event.target as Node)) hide();
    };
    const onKeyDown = (event: KeyboardEvent) => event.key === "Escape" && hide();
    document.addEventListener("pointerup", release);
    document.addEventListener("keydown", onKeyDown);
    // Not :hover in the styles, for the same reason as the clip on /pull-ups (title.tsx).
    window.addEventListener("blur", hide);
    document.addEventListener("visibilitychange", hide);
    return () => {
      document.removeEventListener("pointerup", release);
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("blur", hide);
      document.removeEventListener("visibilitychange", hide);
    };
  }, [open]);

  return (
    <div
      ref={tile}
      className={css.age}
      onPointerEnter={(event) => event.pointerType === "mouse" && show("point")}
      onPointerLeave={(event) => event.pointerType === "mouse" && hide()}
    >
      <Years age={whoopAge.age} younger={whoopAge.younger} />
      {/* Over the whole tile, so the tooltip of 2025 stays away. */}
      <button
        type="button"
        className={css.why}
        aria-label={`Why ${whoopAge.younger} years younger`}
        aria-expanded={open !== null}
        // Leaves the focus where it was. Coming back to the tab would count as focusing this.
        onMouseDown={(event) => event.preventDefault()}
        onFocus={(event) => event.currentTarget.matches(":focus-visible") && show("press")}
        onBlur={hide}
        onClick={() => {
          if (open === "press") hide();
          else if (!open) show("press");
        }}
      >
        <span>why?</span>
      </button>
      <div className={css.card} data-open={open ?? undefined} data-above={above || undefined}>
        {needed && <Details />}
      </div>
    </div>
  );
});
