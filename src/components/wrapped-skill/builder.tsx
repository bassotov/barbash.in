"use client";

import { Check, Copy, Plus, X } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties, type FormEvent, type ReactNode } from "react";
import { AUDIENCES, LOOKS, SECTIONS, SERVICES } from "@/content/wrapped-choices";
import logos from "@/content/wrapped-logos.json";
import { copyText } from "@/lib/copy-text";
import { LOOK_NAMES, accentOf, paperOf } from "@/lib/wrapped-maker";
import { isOn, promptOf, type Answers } from "@/lib/wrapped-prompt";
import css from "./builder.module.css";
import { Demo } from "./demo";

type Step = { answers: Answers; set: (change: Partial<Answers>) => void; /** The browser would not copy the prompt. */ blocked: boolean };

const toggled = (list: string[], one: string) => (list.includes(one) ? list.filter((other) => other !== one) : [...list, one]);

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" className={css.chip} aria-pressed={on} onClick={onClick}>
      {children}
    </button>
  );
}

/** What they added themselves, and a chip to type the next one in. Pressing one takes it away. */
function Own({ list, label, placeholder, onChange }: { list: string[]; label: string; placeholder: string; onChange: (list: string[]) => void }) {
  const [text, setText] = useState("");
  const add = (event?: FormEvent) => {
    event?.preventDefault();
    const one = text.trim();
    if (one && !list.includes(one)) onChange([...list, one]);
    setText("");
  };
  return (
    <>
      {list.map((one) => (
        <button key={one} type="button" className={css.chip} aria-pressed aria-label={`Remove ${one}`} onClick={() => onChange(toggled(list, one))}>
          {one}
          <X aria-hidden />
        </button>
      ))}
      <form className={css.add} onSubmit={add}>
        <Plus aria-hidden />
        <input
          aria-label={label}
          placeholder={placeholder}
          value={text}
          maxLength={44}
          enterKeyHint="done"
          onChange={(event) => setText(event.target.value)}
          onBlur={() => add()}
        />
      </form>
    </>
  );
}

function Services({ answers: { services, otherServices }, set }: Step) {
  return (
    <div className={css.chips}>
      {SERVICES.map(({ id, name }) => {
        const logo = logos[id as keyof typeof logos];
        return (
          <Chip key={id} on={services.includes(id)} onClick={() => set({ services: toggled(services, id) })}>
            {logo && (
              <svg viewBox={logo.box} aria-hidden>
                <path d={logo.d} />
              </svg>
            )}
            {name}
          </Chip>
        );
      })}
      <Own list={otherServices} label="Another app" placeholder="Another one" onChange={(list) => set({ otherServices: list })} />
    </div>
  );
}

function Contents({ answers, set }: Step) {
  const { picks, own } = answers;
  const mine = (section: string, placeholder: string) => (
    <Own list={own[section] ?? []} label="An idea of your own" placeholder={placeholder} onChange={(list) => set({ own: { ...own, [section]: list } })} />
  );
  return (
    <ul className={css.sections}>
      {SECTIONS.map(({ id, name, ideas }) => {
        const on = ideas.some((idea) => isOn(answers, idea.id)) || Boolean(own[id]?.length);
        const toggle = () =>
          set({
            picks: { ...picks, ...Object.fromEntries(ideas.map((idea, i) => [idea.id, !on && i < 2])) },
            own: { ...own, [id]: [] },
          });
        return (
          <li key={id}>
            <button type="button" className={css.section} aria-expanded={on} onClick={toggle}>
              {name}
              <Plus aria-hidden />
            </button>
            {on && (
              <div className={css.chips}>
                {ideas.map((idea) => (
                  <Chip key={idea.id} on={isOn(answers, idea.id)} onClick={() => set({ picks: { ...picks, [idea.id]: !isOn(answers, idea.id) } })}>
                    {idea.label}
                  </Chip>
                ))}
                {mine(id, "Your own")}
              </div>
            )}
          </li>
        );
      })}
      <li>
        <p className={css.section}>Something else</p>
        <div className={css.chips}>{mine("", "The garden, the cat")}</div>
      </li>
    </ul>
  );
}

function Looks({ answers: { look, accent, style }, set }: Step) {
  return (
    <>
      <div className={css.looks}>
        {LOOK_NAMES.map((id) => (
          <button
            key={id}
            type="button"
            aria-pressed={id === look}
            style={{ "--paper-of": paperOf(id), "--accent-of": accentOf(id) } as CSSProperties}
            onClick={() => set({ look: id, accent: "" })}
          >
            <i aria-hidden />
            {LOOKS[id]}
          </button>
        ))}
      </div>
      <label className={css.colour}>
        <input type="color" value={accent || accentOf(look)} onChange={(event) => set({ accent: event.target.value })} />
        Your own colour
      </label>
      <label className={css.field}>
        Or say it in your words
        <textarea rows={2} maxLength={300} placeholder="Like a ski poster from the seventies" value={style} onChange={(event) => set({ style: event.target.value })} />
      </label>
      {style.trim() && <p className={css.small}>Your AI will draw that. The board here can only show the ones above.</p>}
    </>
  );
}

function Finish({ answers, set, blocked }: Step) {
  const { name, audience, also } = answers;
  return (
    <>
      <label className={css.field}>
        Your name on top
        <input autoComplete="name" maxLength={40} value={name} onChange={(event) => set({ name: event.target.value })} />
      </label>
      <fieldset className={css.field}>
        <legend>Who will see it?</legend>
        <div className={css.chips}>
          {AUDIENCES.map((one) => (
            <Chip key={one} on={one === audience} onClick={() => set({ audience: one === audience ? "" : one })}>
              {one}
            </Chip>
          ))}
          {/* One answer, so a new one of their own takes the place of the last. */}
          <Own
            list={audience && !AUDIENCES.includes(audience) ? [audience] : []}
            label="Somebody else"
            placeholder="Somebody else"
            onChange={(list) => set({ audience: list.at(-1) ?? "" })}
          />
        </div>
      </fieldset>
      <label className={css.field}>
        Anything it should know?
        <textarea rows={2} maxLength={500} placeholder="I moved in May. Leave my job out." value={also} onChange={(event) => set({ also: event.target.value })} />
      </label>
      <details className={css.prompt} open={blocked || undefined}>
        <summary>Read the prompt</summary>
        <pre>{promptOf(answers)}</pre>
      </details>
    </>
  );
}

const STEPS = [
  { tab: "Apps", title: "What do you want to highlight?", about: "Pick the apps that have your numbers.", Body: Services },
  { tab: "Board", title: "What should be on it?", about: "Take what you like, and add what only you have.", Body: Contents },
  { tab: "Look", title: "How should it look?", about: "", Body: Looks },
  { tab: "Prompt", title: "Last bits", about: "All of it can stay empty.", Body: Finish },
];

const Out = ({ href, children }: { href: string; children: ReactNode }) => (
  <a href={href} target="_blank" rel="noreferrer">
    {children}
  </a>
);

/** The questions, with a board beside them that answers each one. They end in a prompt that has it all in it. */
export function Builder({ answers, onChange }: { answers: Answers; onChange: (answers: Answers) => void }) {
  const [at, setAt] = useState(0);
  /** The prompt that was copied. When an answer changes after that, it is no longer the one. */
  const [copied, setCopied] = useState("");
  const [blocked, setBlocked] = useState(false);
  const title = useRef<HTMLHeadingElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const { title: question, about, Body } = STEPS[at];
  const last = at === STEPS.length - 1;
  const prompt = promptOf(answers);
  const done = copied === prompt;

  // A new question is read out, and starts at its top.
  useEffect(() => {
    title.current?.focus({ preventScroll: true });
    body.current?.scrollTo(0, 0);
  }, [at]);

  const copy = async () => {
    const worked = await copyText(prompt);
    setCopied(worked ? prompt : "");
    setBlocked(!worked);
  };

  return (
    <main className={css.builder}>
      <Demo answers={answers} />
      <section className={css.panel}>
        <nav className={css.steps} aria-label="Questions">
          {STEPS.map(({ tab }, i) => (
            <button key={tab} type="button" aria-current={i === at ? "step" : undefined} onClick={() => setAt(i)}>
              {tab}
            </button>
          ))}
          <a href="#" aria-label="Back to the film">
            <X aria-hidden />
          </a>
        </nav>
        <div ref={body} className={css.body}>
          <h1 ref={title} tabIndex={-1}>
            {question}
          </h1>
          {about && <p className={css.about}>{about}</p>}
          <Body answers={answers} blocked={blocked} set={(change) => onChange({ ...answers, ...change })} />
        </div>
        <div className={css.end}>
          <div role="status">
            {last && done && (
              <p>
                <b>Now paste it</b> into <Out href="https://chatgpt.com/">ChatGPT</Out>, <Out href="https://claude.ai/new">Claude</Out>,{" "}
                <Out href="https://gemini.google.com/app">Gemini</Out> or whatever you use. Your page is made right there.
              </p>
            )}
            {last && blocked && !done && <p>Your browser would not let me copy. The prompt is above, to copy by hand.</p>}
          </div>
          <button type="button" className={css.main} onClick={last ? copy : () => setAt(at + 1)}>
            {last && (done ? <Check aria-hidden /> : <Copy aria-hidden />)}
            {last ? (done ? "Copied" : "Copy the prompt") : "Next"}
          </button>
        </div>
      </section>
    </main>
  );
}
