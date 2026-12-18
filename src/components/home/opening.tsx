"use client";

import { useEffect } from "react";
import { InlineScript } from "@/components/inline-script";

const KEY = "opening-seen";
const LENGTH_MS = 3700;

/**
 * Plays the opening once per tab session. Later visits keep the name written and only bring the page into focus,
 * straight away (home.module.css). The inline script runs before first paint, so a reload never flashes the opening.
 */
export function Opening() {
  useEffect(() => {
    const done = () => {
      sessionStorage.setItem(KEY, "1");
      document.documentElement.dataset.opened = "";
    };
    const timer = setTimeout(done, LENGTH_MS);
    return () => {
      clearTimeout(timer);
      done();
    };
  }, []);

  return (
    <InlineScript
      html={`try{if(sessionStorage.getItem("${KEY}"))document.documentElement.dataset.opened=""}catch{}`}
    />
  );
}
