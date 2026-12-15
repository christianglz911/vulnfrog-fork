"use client";

import * as React from "react";
import { Menu, X } from "lucide-react";

import { useMediaQuery } from "@/lib/use-media-query";

/**
 * Hamburger menu for the header's section links, below the lg breakpoint. Opens as a sheet from
 * under the header down to the bottom of the screen, and the page behind it can't scroll while
 * it's open. `footer` is pinned at its foot on phones only (from sm up the header has room for it).
 */
export function MobileNav({
  items,
  footer,
}: {
  items: { id: string; label: string }[];
  footer?: React.ReactNode;
}) {
  const [open, setOpen] = React.useState(false);
  const root = React.useRef<HTMLDivElement>(null);
  const button = React.useRef<HTMLButtonElement>(null);
  // The menu is hidden from lg up, so widening the window past that closes it.
  const wide = useMediaQuery("(min-width: 64rem)");
  const shown = open && !wide;

  // Close on Escape (focus back to the button) or on a tap outside.
  React.useEffect(() => {
    if (!shown) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    const onPointer = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [shown]);

  // Lock the page behind the sheet. A desktop scrollbar's width becomes padding, so nothing shifts.
  React.useEffect(() => {
    if (!shown) return;
    const html = document.documentElement;
    const gap = window.innerWidth - html.clientWidth;
    const { overflow, paddingRight } = html.style;
    html.style.overflow = "hidden";
    if (gap > 0) html.style.paddingRight = `${gap}px`;
    return () => {
      html.style.overflow = overflow;
      html.style.paddingRight = paddingRight;
    };
  }, [shown]);

  return (
    <div
      ref={root}
      // Tabbing out of the menu closes it, so focus never lands on links hidden under the sheet.
      // (relatedTarget is null for a click on blank space inside it, which keeps it open.)
      onBlur={(e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget as Node)) setOpen(false);
      }}
      className="lg:hidden"
    >
      <button
        ref={button}
        type="button"
        onClick={() => setOpen(!shown)}
        aria-label="Menu"
        aria-expanded={shown}
        aria-controls="mobile-nav"
        className="flex size-9 items-center justify-center rounded-md text-muted-foreground hover:text-foreground"
      >
        {shown ? <X className="size-5" /> : <Menu className="size-5" />}
      </button>
      {/* Solid, not blurred: the header's own blur would keep this one from seeing the page. */}
      <div
        id="mobile-nav"
        hidden={!shown}
        className="absolute inset-x-0 top-full flex h-[calc(100dvh-3.5rem)] flex-col overflow-y-auto overscroll-contain bg-background"
      >
        <ul className="mx-auto w-full max-w-6xl px-2 py-2 sm:px-4">
          {items.map((item) => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                onClick={() => setOpen(false)}
                className="block rounded-md px-3 py-3 text-base hover:bg-muted"
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>
        {footer && (
          <div className="mx-auto mt-auto w-full max-w-6xl border-t px-4 pt-4 sm:hidden pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-6">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
