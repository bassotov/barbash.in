"use client";

import { Pause, Play, Volume2, VolumeX } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import css from "./film.module.css";

/** The wide cut, from where the page is a column and not a phone. Also in film.module.css. */
const WIDE = "(min-width: 720px)";

type Props = {
  /** What a screen reader says it is. */
  label: string;
  /** Whether there is a sound to turn on, and a wide cut: content/wrapped-film.json, written by scripts/wrapped-film.mjs. */
  sound: boolean;
  wide: boolean;
};

/**
 * The film, playing without sound while it is on the screen. Someone who asked for less motion, or to save data, gets the
 * poster and a play button. If the file is missing or will not play, the poster stays and the buttons go.
 */
export function Film({ label, sound, wide }: Props) {
  const video = useRef<HTMLVideoElement>(null);
  /** They stopped it, or never wanted it to start by itself. Scrolling back does not start it then. */
  const held = useRef(false);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [failed, setFailed] = useState(false);

  const play = useCallback(async () => {
    try {
      await video.current?.play();
    } catch (problem) {
      // Not allowed to start by itself, or stopped again at once: the play button is there. Anything else: no film.
      if (problem instanceof DOMException && ["NotAllowedError", "AbortError"].includes(problem.name)) return;
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    const clip = video.current!;
    // React leaves the attribute out of the HTML, and without it the film may not start by itself.
    clip.muted = true;
    const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
    held.current = matchMedia("(prefers-reduced-motion: reduce)").matches || Boolean(connection?.saveData);
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) clip.pause();
        else if (!held.current) play();
      },
      { threshold: 0.2 },
    );
    seen.observe(clip);
    return () => seen.disconnect();
  }, [play]);

  const toggle = () => {
    held.current = playing;
    if (playing) video.current?.pause();
    else play();
  };

  const toggleSound = () => {
    const clip = video.current!;
    clip.muted = !muted;
    setMuted(!muted);
    if (!muted) return;
    // With sound it is worth seeing from the start.
    clip.currentTime = 0;
    held.current = false;
    play();
  };

  return (
    <div className={css.film} data-wide={wide || undefined} data-ready={(ready && !failed) || undefined}>
      <picture>
        {wide && <source media={WIDE} srcSet="/video/wrapped-skill-wide.jpg" />}
        <img src="/video/wrapped-skill.jpg" alt="" fetchPriority="high" />
      </picture>
      <video
        ref={video}
        aria-label={label}
        muted
        loop
        playsInline
        preload="none"
        onPlaying={() => {
          setReady(true);
          setPlaying(true);
        }}
        onPause={() => setPlaying(false)}
        onClick={failed ? undefined : toggle}
      >
        {wide && <source media={WIDE} src="/video/wrapped-skill-wide.mp4" type="video/mp4" />}
        {/* The browser tries them in order, so this one failing means there is none left. play() then waits forever. */}
        <source src="/video/wrapped-skill.mp4" type="video/mp4" onError={() => setFailed(true)} />
      </video>
      {!failed && (
        <div className={css.buttons}>
          {sound && (
            <button type="button" onClick={toggleSound} aria-label={muted ? "Turn the sound on" : "Turn the sound off"}>
              {muted ? <VolumeX aria-hidden /> : <Volume2 aria-hidden />}
            </button>
          )}
          <button type="button" onClick={toggle} aria-label={playing ? "Pause the film" : "Play the film"}>
            {playing ? <Pause aria-hidden /> : <Play aria-hidden />}
          </button>
        </div>
      )}
    </div>
  );
}
