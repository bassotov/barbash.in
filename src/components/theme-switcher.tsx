"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useId, useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";

const themes = [
  { value: "light", label: "Light", Icon: Sun },
  { value: "system", label: "Same as system", Icon: Monitor },
  { value: "dark", label: "Dark", Icon: Moon },
];

const never = () => () => {};

/** Real radio buttons, so arrow keys and screen readers work without extra code. Coloured for the footer. */
export function ThemeSwitcher({ className }: { className?: string }) {
  const { theme, setTheme } = useTheme();
  const name = useId();
  // The choice lives in the browser, so nothing is marked until React has hydrated.
  const mounted = useSyncExternalStore(
    never,
    () => true,
    () => false,
  );

  return (
    <div role="radiogroup" aria-label="Theme" className={cn("flex", className)}>
      {themes.map(({ value, label, Icon }) => (
        <label
          key={value}
          title={label}
          className="group relative grid size-10 cursor-pointer place-items-center text-(--room-mid) transition-colors hover:text-(--room-ink) has-checked:text-(--room-ink) md:size-8"
        >
          <input
            type="radio"
            name={name}
            value={value}
            checked={mounted && theme === value}
            onChange={() => setTheme(value)}
            aria-label={label}
            className="peer absolute inset-0 cursor-pointer appearance-none rounded-full outline-none"
          />
          <span
            aria-hidden
            className="pointer-events-none absolute inset-1 rounded-full transition-colors duration-300 peer-checked:bg-(--room-line) peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-(--orange) md:inset-0.5"
          />
          <Icon aria-hidden className="pointer-events-none relative size-[15px]" />
        </label>
      ))}
    </div>
  );
}
