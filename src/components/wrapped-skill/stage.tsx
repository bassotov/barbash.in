"use client";

import dynamic from "next/dynamic";
import { useState, useSyncExternalStore, type ReactNode } from "react";
import { NOTHING } from "@/lib/wrapped-prompt";

const Builder = dynamic(() => import("./builder").then((all) => all.Builder), { ssr: false });

const listen = (changed: () => void) => {
  addEventListener("hashchange", changed);
  return () => removeEventListener("hashchange", changed);
};

/** The hero, the questions at #make, or where to paste the prompt at #paste. What was answered stays while somebody goes back and forth. */
export function Stage({ children }: { children: ReactNode }) {
  const at = useSyncExternalStore(listen, () => location.hash, () => "");
  const making = at === "#make" || at === "#paste";
  const [answers, setAnswers] = useState(NOTHING);
  return (
    <>
      {/* Hidden and not gone: the film stops by itself and goes on where it was. */}
      <div hidden={making}>{children}</div>
      {making && <Builder answers={answers} onChange={setAnswers} pasting={at === "#paste"} />}
    </>
  );
}
