"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import css from "./pull-ups.module.css";
import type { Video } from "./videos";

type Props = {
  video: Video;
  /** The start of the text, kept on one line with the button. */
  start: string;
  /** The rest of it. */
  children?: ReactNode;
};

/**
 * A link to a video. Pointing at it plays the clip beside the page, where there is room. The clip goes beside the
 * nearest box with a position.
 */
export function VideoLink({ video, start, children }: Props) {
  const clip = useRef<HTMLVideoElement>(null);
  const [shown, setShown] = useState(false);

  const show = () => {
    setShown(true);
    // The same room as .clip in the styles. Without it the video would download to play unseen.
    if (!matchMedia("(hover: hover) and (min-width: 1280px) and (prefers-reduced-motion: no-preference)").matches) return;
    // Leaving before it has loaded rejects the promise. Nothing to do about it.
    clip.current?.play().catch(() => {});
  };
  const hide = () => {
    setShown(false);
    clip.current?.pause();
  };

  // Not :hover in the styles: after a click opens YouTube, the browser keeps the link hovered until the pointer moves
  // again, and the clip was still playing when you came back.
  useEffect(() => {
    window.addEventListener("blur", hide);
    document.addEventListener("visibilitychange", hide);
    return () => {
      window.removeEventListener("blur", hide);
      document.removeEventListener("visibilitychange", hide);
    };
  }, []);

  return (
    <>
      <a
        className={css.video}
        href={video.href}
        target="_blank"
        rel="noreferrer"
        onPointerEnter={show}
        onPointerLeave={hide}
        onFocus={(event) => event.currentTarget.matches(":focus-visible") && show()}
        onBlur={hide}
        onClick={(event) => {
          hide();
          // A mouse click leaves the focus here, and coming back to the tab would count as focusing the link.
          if (event.detail) event.currentTarget.blur();
        }}
      >
        <span>
          <svg viewBox="0 0 28 20" role="img" aria-label="Video on YouTube:">
            <path d="M27.4 3.1A3.5 3.5 0 0 0 24.9.6C22.7 0 14 0 14 0S5.3 0 3.1.6A3.5 3.5 0 0 0 .6 3.1C0 5.3 0 10 0 10s0 4.7.6 6.9a3.5 3.5 0 0 0 2.5 2.5C5.3 20 14 20 14 20s8.7 0 10.9-.6a3.5 3.5 0 0 0 2.5-2.5c.6-2.2.6-6.9.6-6.9s0-4.7-.6-6.9Z" />
            <path d="m11.2 14.3 7.3-4.3-7.3-4.3Z" />
          </svg>
          {start}
        </span>
        {children && <> {children}</>}
      </a>
      {/* Decorative: the link says where it goes. */}
      <video
        ref={clip}
        className={css.clip}
        data-shown={shown || undefined}
        src={video.clip}
        poster={video.poster.src}
        width={video.poster.width / 2}
        height={video.poster.height / 2}
        muted
        loop
        playsInline
        preload="none"
        tabIndex={-1}
        aria-hidden
      />
    </>
  );
}
