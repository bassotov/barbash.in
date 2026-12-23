"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useState, type MouseEvent, type ReactNode } from "react";
import css from "./copy-prompt.module.css";

/** For browsers without the clipboard API, and pages opened without https. */
function copyTheOldWay(text: string) {
  const field = document.createElement("textarea");
  field.value = text;
  field.readOnly = true;
  field.style.cssText = "position:fixed;top:0;opacity:0";
  document.body.append(field);
  field.select();
  try {
    return document.execCommand("copy");
  } catch {
    return false;
  } finally {
    field.remove();
  }
}

type Props = {
  prompt: string;
  /** Under the button until it is pressed. */
  children?: ReactNode;
};

/** The one thing to do on this page. Once it is done, the line under it says what comes next. */
export function CopyPrompt({ prompt, children }: Props) {
  const [done, setDone] = useState<"copied" | "blocked" | null>(null);
  /** The button says it for a moment, and can then be pressed again. The line under it stays. */
  const [fresh, setFresh] = useState(false);

  useEffect(() => {
    if (!fresh) return;
    const timer = setTimeout(() => setFresh(false), 3000);
    return () => clearTimeout(timer);
  }, [fresh]);

  const copy = async (event: MouseEvent<HTMLButtonElement>) => {
    const button = event.currentTarget;
    let copied = true;
    try {
      await navigator.clipboard.writeText(prompt);
    } catch {
      copied = copyTheOldWay(prompt);
      button.focus({ preventScroll: true });
    }
    setDone(copied ? "copied" : "blocked");
    setFresh(copied);
  };

  return (
    <div className={css.copy}>
      <button type="button" className={css.button} data-fresh={fresh || undefined} onClick={copy}>
        <span aria-hidden={fresh}>
          <Copy aria-hidden />
          Copy the prompt
        </span>
        <span aria-hidden={!fresh}>
          <Check aria-hidden />
          Copied
        </span>
      </button>
      <div className={css.next} data-held={children ? "" : undefined}>
        {!done && children}
        <p role="status">
          {done === "copied" && (
            <>
              <b>Now paste it into a new chat</b> in Claude, ChatGPT Work, Codex or Cursor. <a href="#where">Which one?</a>
            </>
          )}
          {done === "blocked" && (
            <>
              <b>Your browser would not let me copy.</b> Here it is, selected. Copy it by hand.
            </>
          )}
        </p>
        {done === "blocked" && (
          <textarea aria-label="The prompt" readOnly autoFocus rows={5} value={prompt} onFocus={(event) => event.currentTarget.select()} />
        )}
      </div>
    </div>
  );
}

/** On a phone: the page to the computer, by whatever they use for that. */
export function SendToComputer({ link, title }: { link: string; title: string }) {
  const send = (event: MouseEvent<HTMLAnchorElement>) => {
    if (!navigator.share) return;
    event.preventDefault();
    // Rejects when they close the sheet without choosing.
    navigator.share({ title, url: link }).catch(() => {});
  };
  return (
    <p className={css.send}>
      On your phone now? The Claude app can make it right there. For the others,{" "}
      <a href={`mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(link)}`} onClick={send}>
        send this page to your computer
      </a>
      .
    </p>
  );
}
