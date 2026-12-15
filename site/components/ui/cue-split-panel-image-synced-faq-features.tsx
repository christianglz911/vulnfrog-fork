"use client";

import * as React from "react";

import { Tags } from "@/components/tags";
import { cn } from "@/lib/utils";

export interface FaqItem {
  title: string;
  body: string;
  /** The real technical terms, shown as small tags. */
  tags?: string[];
}

interface FaqAccordionProps {
  id?: string;
  eyebrow: string;
  heading: string;
  items: FaqItem[];
  className?: string;
}

const EASE = "cubic-bezier(.22,1,.36,1)";
const num = (i: number) => String(i + 1).padStart(2, "0");

/**
 * Heading on the left, a numbered accordion on the right (one item open at a time).
 * Stacked on small screens.
 */
export function FaqAccordion({ id, eyebrow, heading, items, className }: FaqAccordionProps) {
  const [open, setOpen] = React.useState<number | null>(0);
  const baseId = React.useId();

  return (
    <section
      id={id}
      aria-labelledby={`${baseId}-title`}
      className={cn(
        "mx-auto grid w-full max-w-6xl grid-cols-1 gap-10 px-4 py-20 sm:px-6 lg:grid-cols-[2fr_3fr] lg:gap-16",
        className,
      )}
    >
      <div>
        <p data-reveal className="font-mono text-xs font-bold tracking-tight text-brand uppercase">{eyebrow}</p>
        <h2
          data-reveal
          id={`${baseId}-title`}
          className="mt-3 max-w-md text-3xl font-semibold tracking-tight text-balance sm:text-4xl"
        >
          {heading}
        </h2>
      </div>

      <div className="border-t border-foreground/20">
        {items.map((item, i) => {
          const isOpen = open === i;
          return (
            <div key={item.title} data-reveal className="border-b border-foreground/20">
              <h3>
                <button
                  type="button"
                  id={`${baseId}-q${i}`}
                  aria-expanded={isOpen}
                  aria-controls={`${baseId}-a${i}`}
                  onClick={() => setOpen(isOpen ? null : i)}
                  className={cn(
                    "grid w-full grid-cols-[40px_1fr_22px] items-center gap-x-6 py-[22px] text-left transition-colors duration-300",
                    isOpen ? "text-foreground" : "text-foreground/60 hover:text-foreground/80",
                  )}
                >
                  <span className="font-mono text-xs font-bold tracking-tight">{num(i)}</span>
                  <span className="text-lg leading-snug tracking-tight">{item.title}</span>
                  {/* Plus that turns into a minus. */}
                  <span aria-hidden className="relative size-3.5 justify-self-end">
                    <span
                      className={cn(
                        "absolute top-0 left-1/2 h-full w-px -translate-x-1/2 bg-current transition-transform duration-300",
                        isOpen && "rotate-90",
                      )}
                    />
                    <span
                      className={cn(
                        "absolute top-1/2 left-0 h-px w-full -translate-y-1/2 bg-current transition-transform duration-300",
                        isOpen && "rotate-180",
                      )}
                    />
                  </span>
                </button>
              </h3>
              {/* 0fr to 1fr rows animates the height without measuring it. */}
              <div
                id={`${baseId}-a${i}`}
                role="region"
                aria-labelledby={`${baseId}-q${i}`}
                inert={!isOpen}
                className={cn(
                  "grid transition-[grid-template-rows] duration-500 motion-reduce:duration-150",
                  isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
                )}
                style={{ transitionTimingFunction: EASE }}
              >
                <div className="min-h-0 overflow-hidden">
                  <div className="pb-[26px] pl-16">
                    <p className="max-w-prose text-[15px] leading-[1.48] text-foreground/60">{item.body}</p>
                    <Tags items={item.tags} className="mt-4" />
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
