"use client";

import * as React from "react";
import { Moon, Sun } from "lucide-react";

const KEY = "theme";
const DARK_QUERY = "(prefers-color-scheme: dark)";

/** The visitor's saved choice, else the OS setting. SCRIPT below does the same before React loads. */
function prefersDark() {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved) return saved === "dark";
  } catch {
    // Storage blocked (e.g. strict privacy mode): fall back to the OS setting.
  }
  return matchMedia(DARK_QUERY).matches;
}

/** Sets .dark or .light on <html>; Tailwind's dark: variant and the hero demo both read it. */
function apply(dark: boolean) {
  const c = document.documentElement.classList;
  c.toggle("dark", dark);
  c.toggle("light", !dark);
}

const SCRIPT = `(function(){var d;try{var t=localStorage.getItem("${KEY}");if(t)d=t==="dark"}catch(e){}if(d===undefined)d=matchMedia("${DARK_QUERY}").matches;var c=document.documentElement.classList;c.toggle("dark",d);c.toggle("light",!d)})()`;

/** Goes in <head>: sets the theme class while the HTML is parsed, so the page never flashes the wrong theme. */
export function ThemeScript() {
  // text/plain on the client: the script only needs to run once from the HTML, and React warns about rendering scripts.
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: SCRIPT }}
    />
  );
}

export function ThemeToggle() {
  React.useLayoutEffect(() => {
    // Re-apply after React's dev-mode remount clears <html>'s classes,
    // and keep following the OS setting until the visitor picks one.
    const media = matchMedia(DARK_QUERY);
    const sync = () => apply(prefersDark());
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  const toggle = () => {
    const dark = !document.documentElement.classList.contains("dark");
    apply(dark);
    try {
      localStorage.setItem(KEY, dark ? "dark" : "light");
    } catch {
      // Storage blocked: the choice still applies, it just won't be remembered.
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Toggle dark mode"
      title="Toggle dark mode"
      className="flex size-9 items-center justify-center rounded-md text-muted-foreground hover:text-foreground"
    >
      {/* The icon shows the mode you'd switch to. */}
      <Moon className="size-4 dark:hidden" />
      <Sun className="hidden size-4 dark:block" />
    </button>
  );
}
