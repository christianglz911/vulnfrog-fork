"use client";

import * as React from "react";

/**
 * Adds [data-revealed] to each [data-reveal] element as it scrolls into view, which plays its
 * entrance animation (see globals.css). Elements that arrive together enter one after another.
 */
export function RevealOnScroll() {
  React.useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        let n = 0;
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target as HTMLElement;
          // Only the ones on screen take turns; anything above it is off screen anyway.
          const onScreen = entry.boundingClientRect.bottom > 0;
          if (onScreen) el.style.setProperty("--reveal-delay", `${Math.min(n++, 5) * 90}ms`);
          el.setAttribute("data-revealed", "");
          io.unobserve(el);
        }
      },
      // The huge top margin counts everything above the screen as seen, so jumping past a section
      // (a header link, a reload halfway down) still reveals it for when you scroll back up.
      { rootMargin: "100000px 0px -8% 0px" },
    );
    document.querySelectorAll("[data-reveal]:not([data-revealed])").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return null;
}
