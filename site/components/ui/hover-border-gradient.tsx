"use client";

import * as React from "react";
import { motion, useInView } from "framer-motion";

import { PALETTE } from "@/lib/site";
import { useReducedMotion } from "@/lib/use-media-query";
import { cn } from "@/lib/utils";

/**
 * A thin gray border with a green glint that travels round it; on hover the whole edge lights up
 * lime. Adapted from the "hover border gradient" component: brand colours in place of white and
 * blue, still for reduced motion, and paused while off screen.
 *
 * The children's box sits 1px inside the border and must have an opaque background, so the glint
 * only shows along the edge.
 */

type Direction = "TOP" | "LEFT" | "BOTTOM" | "RIGHT";

// Each colour fades to itself at zero alpha, so the glint's edge doesn't wash out to white.
const CLEAR_GREEN = "rgba(61, 154, 58, 0)";
const CLEAR_LIME = "rgba(155, 211, 90, 0)";

const MOVING: Record<Direction, string> = {
  TOP: `radial-gradient(20.7% 50% at 50% 0%, ${PALETTE.green} 0%, ${CLEAR_GREEN} 100%)`,
  LEFT: `radial-gradient(16.6% 43.1% at 0% 50%, ${PALETTE.green} 0%, ${CLEAR_GREEN} 100%)`,
  BOTTOM: `radial-gradient(20.7% 50% at 50% 100%, ${PALETTE.green} 0%, ${CLEAR_GREEN} 100%)`,
  RIGHT: `radial-gradient(16.2% 41.2% at 100% 50%, ${PALETTE.green} 0%, ${CLEAR_GREEN} 100%)`,
};

const HIGHLIGHT = `radial-gradient(75% 181.16% at 50% 50%, ${PALETTE.lime} 0%, ${CLEAR_LIME} 100%)`;

const ORDER: Direction[] = ["TOP", "LEFT", "BOTTOM", "RIGHT"];

export function HoverBorderGradient({
  children,
  containerClassName,
  className,
  as: Element = "button",
  duration = 1,
  clockwise = true,
  ...props
}: React.PropsWithChildren<
  {
    as?: React.ElementType;
    containerClassName?: string;
    className?: string;
    /** Seconds the glint takes from one side to the next */
    duration?: number;
    clockwise?: boolean;
  } & React.HTMLAttributes<HTMLElement>
>) {
  const ref = React.useRef<HTMLElement>(null);
  const [hovered, setHovered] = React.useState(false);
  const [direction, setDirection] = React.useState<Direction>("BOTTOM");
  const still = useReducedMotion();
  const inView = useInView(ref);

  React.useEffect(() => {
    if (hovered || still || !inView) return;
    const id = window.setInterval(() => {
      setDirection((d) => ORDER[(ORDER.indexOf(d) + (clockwise ? ORDER.length - 1 : 1)) % ORDER.length]);
    }, duration * 1000);
    return () => window.clearInterval(id);
  }, [hovered, still, inView, clockwise, duration]);

  return (
    <Element
      ref={ref}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={cn(
        "relative flex h-min w-fit flex-col items-center justify-center rounded-full bg-black/10 p-px dark:bg-white/15",
        containerClassName,
      )}
      {...props}
    >
      <div className={cn("z-10 w-auto rounded-[inherit] bg-background px-4 py-2 text-foreground", className)}>
        {children}
      </div>
      <motion.div
        aria-hidden
        className="absolute inset-0 z-0 overflow-hidden rounded-[inherit]"
        style={{ filter: "blur(2px)" }}
        initial={{ background: MOVING[direction] }}
        animate={{ background: hovered ? [MOVING[direction], HIGHLIGHT] : MOVING[direction] }}
        transition={{ ease: "linear", duration }}
      />
    </Element>
  );
}
