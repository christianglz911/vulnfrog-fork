"use client";

import * as React from "react";
import { motion, useInView, useMotionValueEvent, useScroll } from "framer-motion";

import { AlertPhone, PHONE, PhoneBody } from "@/components/alert-phone";
import { ChatDemo, HeroDemo } from "@/components/hero-demo";
import { HoverBorderGradient } from "@/components/ui/hover-border-gradient";
import { useMediaQuery, useReducedMotion } from "@/lib/use-media-query";
import { cn } from "@/lib/utils";

/**
 * The hero and the two use cases as one pinned stage, like the editor on code.visualstudio.com.
 * The hero's chat window stays put while the pitch scrolls away, and the first use case comes in
 * on the left. The next stretch of scroll slides the chat to the left and turns it into a phone
 * getting an alert, with the second use case on the right. Then the next section slides up over
 * the stage while it's still pinned, like a card laid on a stack.
 *
 * Only on screens wide and tall enough for the phone (the `stage` variant in app/globals.css);
 * smaller ones get the plain page: hero with its chat, then each use case, the phone below the
 * second.
 */

/** The `stage` variant in app/globals.css, for JavaScript. Keep the two in step. */
const STAGE_QUERY = "(min-width: 64rem) and (min-height: 40rem)";

/**
 * How far through the pinned scroll each step starts. From about 0.68 on, the next section is
 * sliding over the stage (its last screen of the track). The #use-cases anchor lands inside step 1.
 */
const ASK_AT = 0.2;
const ALERT_AT = 0.43;

const EASE = [0.22, 1, 0.36, 1] as const;

type Step = 0 | 1 | 2;
const stepAt = (progress: number): Step => (progress < ASK_AT ? 0 : progress < ALERT_AT ? 1 : 2);

export function HeroStage({
  hero,
  ask,
  alert,
  next,
}: {
  /** The pitch beside the chat */
  hero: React.ReactNode;
  /** First use case: asking questions */
  ask: React.ReactNode;
  /** Second use case: alerts */
  alert: React.ReactNode;
  /** The section after, which slides up over the stage */
  next: React.ReactNode;
}) {
  const track = React.useRef<HTMLDivElement>(null);
  const flowPhone = React.useRef<HTMLDivElement>(null);
  const staged = useMediaQuery(STAGE_QUERY);
  const flowPhoneSeen = useInView(flowPhone, { once: true, amount: 0.5 });

  // `run` counts arrivals at step 2, so the phone plays its alert from the top every time.
  const [view, setView] = React.useState<{ step: Step; run: number }>({ step: 0, run: 0 });
  const { scrollYProgress } = useScroll({ target: track, offset: ["start start", "end end"] });
  useMotionValueEvent(scrollYProgress, "change", (progress) => {
    const next = stepAt(progress);
    setView((v) => (v.step === next ? v : { step: next, run: next === 2 ? v.run + 1 : v.run }));
  });

  const step = staged ? view.step : 0;

  return (
    <>
      <div ref={track} className="relative stage:h-[calc(400svh-3.5rem)]">
        {/* The pitch. On the stage it scrolls away over the pinned chat. */}
        <section className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-4 pt-16 pb-24 sm:px-6 lg:grid-cols-2 lg:pt-24 stage:pointer-events-none stage:relative stage:z-10 stage:h-[calc(100svh-3.5rem)] stage:py-0">
          <div className="stage:pointer-events-auto">{hero}</div>
          <div data-enter className="[--enter-y:40px] [--i:3] stage:hidden">
            <HeroDemo />
          </div>
        </section>

        {/* Two ways to use it, on a tinted band with a faint grid. On the stage: one screen, pinned under the header for
            the whole track, its tint fading in once the pitch has gone. Off the stage, each use case
            slides in from its side as it scrolls into view (clipped, so the slide can't widen the page). */}
        <section
          aria-label="Two ways to use Vulnfrog"
          className="overflow-x-clip stage:pointer-events-none stage:absolute stage:inset-0"
        >
          <div id="use-cases" className="scroll-mt-14 stage:absolute stage:top-[80svh]" />
          <div
            className={cn(
              "relative bg-muted dark:bg-muted/50 stage:sticky stage:top-14 stage:h-[calc(100svh-3.5rem)]",
              "stage:transition-colors stage:duration-700 motion-reduce:transition-none",
              step === 0 && "stage:bg-transparent dark:stage:bg-transparent",
            )}
          >
            <div
              aria-hidden
              className={cn(
                "grid-backdrop pointer-events-none absolute inset-0",
                "stage:transition-opacity stage:duration-700 motion-reduce:transition-none",
                step === 0 && "stage:opacity-0",
              )}
            />
            <div className="relative mx-auto grid max-w-6xl grid-cols-1 gap-16 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:gap-12 stage:block stage:h-full stage:py-0">
              <Slot side="left" shown={step === 1}>
                {ask}
              </Slot>
              <Slot side="right" shown={step === 2} className="lg:col-start-2 lg:row-start-2 lg:self-center">
                {alert}
              </Slot>
              <div
                ref={flowPhone}
                data-reveal
                className="flex justify-center [--enter-y:48px] lg:col-start-1 lg:row-start-2 stage:hidden"
              >
                <AlertPhone play={flowPhoneSeen} />
              </div>
              <Device phone={step === 2} run={view.run} />
            </div>
          </div>
        </section>
      </div>

      {/* The next section, on an opaque sheet. On the stage it starts one screen before the track
          ends, so it rides up over the pinned stage and covers it just as the pin lets go. */}
      <div className="relative z-10 bg-background stage:-mt-[calc(100svh-3.5rem)] stage:rounded-t-[2rem] stage:border-t stage:shadow-[0_-24px_60px_-28px_rgba(0,0,0,.35)] dark:stage:shadow-[0_-24px_60px_-20px_rgba(0,0,0,.8)]">
        {next}
      </div>
    </>
  );
}

/**
 * One use case's copy: on the stage, a half of it, faded in on its step. Off the stage, it slides in
 * from its side as it scrolls into view (data-reveal; on the stage that plays unseen on load).
 */
function Slot({
  side,
  shown,
  className,
  children,
}: {
  side: "left" | "right";
  shown: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "stage:absolute stage:inset-y-0 stage:flex stage:w-[calc(50%-3rem)] stage:items-center",
        "stage:transition-[opacity,translate] stage:duration-500 stage:ease-out motion-reduce:transition-none",
        side === "left" ? "stage:left-6" : "stage:right-6",
        shown ? "stage:pointer-events-auto stage:delay-200" : "stage:pointer-events-none stage:translate-y-6 stage:opacity-0",
        className,
      )}
    >
      <div data-reveal className={side === "left" ? "[--enter-x:-48px] [--enter-y:0px]" : "[--enter-x:48px] [--enter-y:0px]"}>
        {children}
      </div>
    </div>
  );
}

/**
 * The chat window that turns into a phone. The frame keeps the glinting edge and reshapes from
 * the chat's size to the phone's while it slides across, as the chat fades out and the phone in.
 * Both keep their own size throughout (the chat is as wide as its half of the stage: 100cqw), so
 * nothing inside reflows mid-move.
 */
function Device({ phone, run }: { phone: boolean; run: number }) {
  const still = useReducedMotion();

  return (
    <div
      className={cn(
        "pointer-events-auto absolute inset-y-0 right-6 hidden w-[calc(50%-3rem)] flex-col justify-center @container stage:flex",
        "transition-[translate] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
        phone && "-translate-x-[calc(100%+3rem)]",
      )}
    >
      <div data-enter className="[--enter-y:40px] [--i:3]">
        <motion.div
          className="mx-auto"
          initial={false}
          animate={
            phone
              ? { width: PHONE.width + 2, height: PHONE.height + 2, borderRadius: 44 }
              : { width: "100%", height: "auto", borderRadius: 16 }
          }
          transition={still ? { duration: 0 } : { duration: 0.7, ease: EASE }}
        >
          <HoverBorderGradient
            as="div"
            containerClassName="size-full rounded-[inherit] shadow-xl shadow-black/5 dark:shadow-black/40"
            className="relative size-full overflow-hidden p-0 text-left"
          >
            <div
              inert={phone}
              className={cn("w-[calc(100cqw-2px)] transition-opacity duration-300 motion-reduce:transition-none", phone && "opacity-0")}
            >
              <ChatDemo active={!phone} />
            </div>
            <div
              inert={!phone}
              className={cn(
                "absolute top-0 left-1/2 -translate-x-1/2 rounded-[inherit] transition-opacity duration-500 motion-reduce:transition-none",
                phone ? "delay-200" : "opacity-0",
              )}
              style={{ width: PHONE.width }}
            >
              <PhoneBody key={run} play={phone} />
            </div>
          </HoverBorderGradient>
        </motion.div>
      </div>
    </div>
  );
}
