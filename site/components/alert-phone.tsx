"use client";

import * as React from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, Hash, Plus } from "lucide-react";

import { HoverBorderGradient } from "@/components/ui/hover-border-gradient";
import { TabBar, type TabBarItem } from "@/components/ui/xevrion-tab-bar";
import { useReducedMotion } from "@/lib/use-media-query";
import { cn } from "@/lib/utils";

/**
 * A phone showing a team chat app, where Vulnfrog's bot posts an alert and the agent it woke up
 * replies. Built on the xevrion ui-lab tab bar demo: its bezel, status bar, tab bar and size.
 */

/** Bezel included. The edge round it adds 1px a side. */
export const PHONE = { width: 320, height: 560 };

/** When each beat lands, in ms after the phone starts playing. */
const BEATS = {
  banner: 900, // the notification drops in
  open: 3600, // it opens the alert
  typing: 5200, // the agent starts typing
  reply: 7400, // the agent replies
};
const ORDER = [BEATS.banner, BEATS.open, BEATS.typing, BEATS.reply];

// Demo fleet: host names are made up; the OpenSSH facts are real (same as the hero chat).
const ALERT = {
  banner: "CVE-2024-6387 just landed on CISA's exploited list. web-01 and web-03 are exposed.",
  title: "Now being exploited: CVE-2024-6387",
  facts: ["web-01, web-03 run OpenSSH 9.6p1", "Port 22 open to the internet", "Fix: upgrade openssh-server to 9.8p1"],
  woke: "Woke Hermes for a 15-minute, read-only look.",
  reply: "Checked both servers. No sign anyone is exploiting them yet. Patch steps are in the thread.",
};

const DESCRIPTION = `Demo: a team chat on a phone. Vulnfrog's bot posts an alert: ${ALERT.banner} It wakes the Hermes agent, which replies: ${ALERT.reply}`;

const TABS: TabBarItem[] = [
  { id: "home", label: "Home", icon: <path d="M3.5 10.5 12 3.5l8.5 7V20a1 1 0 0 1-1 1H15v-6H9v6H4.5a1 1 0 0 1-1-1z" /> },
  { id: "dms", label: "DMs", icon: <path d="M20.5 11.5a8.5 8.5 0 0 1-12.4 7.6L3.5 20.5l1.4-4.4a8.5 8.5 0 1 1 15.6-4.6z" /> },
  {
    id: "activity",
    label: "Activity",
    icon: (
      <>
        <path d="M6 9.5a6 6 0 0 1 12 0c0 5.5 2.5 7 2.5 7h-17S6 15 6 9.5z" />
        <path d="M10 19.5a2 2 0 0 0 4 0z" />
      </>
    ),
  },
  {
    id: "you",
    label: "You",
    icon: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 20.5a8 8 0 0 1 16 0z" />
      </>
    ),
  },
];

/* ---------- Small pieces ---------- */

function FrogAvatar({ className }: { className?: string }) {
  return (
    <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-lg bg-brand/12", className)}>
      <Image src="/vulnfrog-mark.png" alt="" width={22} height={22} />
    </span>
  );
}

function AgentAvatar({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "flex size-8 shrink-0 items-center justify-center rounded-lg bg-violet-500 text-[13px] font-semibold text-white",
        className,
      )}
    >
      H
    </span>
  );
}

function AppBadge() {
  return (
    <span className="rounded-[3px] bg-muted px-1 py-px text-[9px] leading-none font-semibold text-muted-foreground">
      APP
    </span>
  );
}

function Message({
  avatar,
  name,
  time,
  children,
}: {
  avatar: React.ReactNode;
  name: string;
  time: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex gap-2">
      {avatar}
      <div className="min-w-0 flex-1 text-[13px] leading-snug">
        <p className="flex items-center gap-1.5">
          <span className="font-semibold">{name}</span>
          <AppBadge />
          <span className="text-[11px] text-muted-foreground">{time}</span>
        </p>
        <div className="mt-0.5">{children}</div>
      </div>
    </div>
  );
}

function Battery() {
  return (
    <svg viewBox="0 0 27 13" className="h-[13px] w-[27px]" aria-hidden>
      <rect x="0.5" y="0.5" width="23" height="12" rx="3.5" fill="none" stroke="currentColor" opacity="0.35" />
      <rect x="2" y="2" width="17" height="9" rx="2" fill="currentColor" />
      <path d="M25 4.5v4c.8-.3 1.5-1.1 1.5-2s-.7-1.7-1.5-2z" fill="currentColor" opacity="0.4" />
    </svg>
  );
}

const rowClass = "flex w-full items-center gap-2.5 py-1.5 text-left";
const groupClass = "mt-4 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase";

/* ---------- Screens ---------- */

function HomeScreen({ unread, onOpen }: { unread: boolean; onOpen: () => void }) {
  return (
    <div className="h-full overflow-hidden px-5 pt-1">
      <p className="text-[11px] font-medium text-muted-foreground">Demo workspace</p>
      <p className="text-lg font-semibold">Home</p>
      <p className={groupClass}>Channels</p>
      <ul className="mt-1 text-[14px]">
        {["deploys", "general"].map((name) => (
          <li key={name} className={cn(rowClass, "text-muted-foreground")}>
            <Hash className="size-4" aria-hidden />
            {name}
          </li>
        ))}
        <li>
          <button
            type="button"
            onClick={onOpen}
            className={cn(rowClass, unread ? "font-semibold text-foreground" : "text-muted-foreground")}
          >
            <Hash className="size-4" aria-hidden />
            security-alerts
            {unread && (
              <span className="ms-auto rounded-full bg-red-500 px-1.5 text-[11px] leading-[18px] font-semibold text-white">
                1<span className="sr-only"> unread</span>
              </span>
            )}
          </button>
        </li>
      </ul>
      <p className={groupClass}>Apps</p>
      <ul className="mt-1 text-[14px]">
        <li className={rowClass}>
          <FrogAvatar className="size-6 rounded-md [&_img]:size-4" />
          Vulnfrog <AppBadge />
        </li>
        <li className={rowClass}>
          <AgentAvatar className="size-6 rounded-md text-[11px]" />
          Hermes <AppBadge />
        </li>
      </ul>
    </div>
  );
}

function AlertScreen({ beat, still }: { beat: number; still: boolean }) {
  const enter = still ? false : { opacity: 0, y: 8 };
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2 border-b px-3 pb-2.5">
        <ChevronLeft className="size-5 shrink-0 text-muted-foreground" aria-hidden />
        <div className="min-w-0">
          <p className="flex items-center gap-0.5 text-[15px] font-semibold">
            <Hash className="size-3.5" aria-hidden />
            security-alerts
          </p>
          <p className="text-[11px] text-muted-foreground">Vulnfrog, Hermes, and 4 others</p>
        </div>
      </div>

      {/* Newest at the bottom; older messages slide up out of view. */}
      <div className="flex min-h-0 flex-1 flex-col justify-end gap-3.5 overflow-hidden px-3 py-3">
        <Message avatar={<FrogAvatar />} name="Vulnfrog" time="8:00 AM">
          <p className="text-muted-foreground">Morning check: 14 servers, nothing new.</p>
        </Message>

        {beat >= 1 && (
          <motion.div initial={enter} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
            <Message avatar={<FrogAvatar />} name="Vulnfrog" time="9:41 AM">
              <p className="font-semibold">{ALERT.title}</p>
              <ul className="mt-1.5 space-y-0.5 border-l-[3px] border-red-500 pl-2 text-[12px]">
                {ALERT.facts.map((fact) => (
                  <li key={fact}>{fact}</li>
                ))}
              </ul>
              <p className="mt-1.5 text-[12px] text-muted-foreground">{ALERT.woke}</p>
            </Message>
          </motion.div>
        )}

        <AnimatePresence initial={false} mode="popLayout">
          {beat === 3 && (
            <motion.p
              key="typing"
              initial={enter}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="flex items-center gap-2 text-[12px] text-muted-foreground"
            >
              <span className="flex gap-0.5" aria-hidden>
                {[0, 150, 300].map((delay) => (
                  <span
                    key={delay}
                    className="size-1 animate-bounce rounded-full bg-muted-foreground"
                    style={{ animationDelay: `${delay}ms` }}
                  />
                ))}
              </span>
              Hermes is typing…
            </motion.p>
          )}
          {beat >= 4 && (
            <motion.div key="reply" initial={enter} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
              <Message avatar={<AgentAvatar />} name="Hermes" time="9:42 AM">
                <p>{ALERT.reply}</p>
              </Message>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="mx-3 mb-2 flex items-center gap-2 rounded-xl border px-3 py-2 text-[13px] text-muted-foreground">
        <Plus className="size-4" aria-hidden />
        Message #security-alerts
      </div>
    </div>
  );
}

function DmScreen({ replied }: { replied: boolean }) {
  return (
    <div className="h-full overflow-hidden px-5 pt-1">
      <p className="text-lg font-semibold">Direct messages</p>
      <ul className="mt-3 space-y-3 text-[13px]">
        <li className="flex gap-2.5">
          <AgentAvatar />
          <div className="min-w-0">
            <p className="font-semibold">Hermes</p>
            <p className="truncate text-muted-foreground">{replied ? ALERT.reply : "Standing by."}</p>
          </div>
        </li>
        <li className="flex gap-2.5">
          <FrogAvatar />
          <div className="min-w-0">
            <p className="font-semibold">Vulnfrog</p>
            <p className="truncate text-muted-foreground">Weekly report: 14 servers, 2 to patch.</p>
          </div>
        </li>
      </ul>
    </div>
  );
}

function YouScreen() {
  return (
    <div className="h-full overflow-hidden px-5 pt-1">
      <div className="flex items-center gap-3">
        <span className="flex size-12 items-center justify-center rounded-xl bg-muted text-lg font-semibold">Y</span>
        <div>
          <p className="text-[15px] font-semibold">You</p>
          <p className="flex items-center gap-1.5 text-[12px] text-muted-foreground">
            <span className="size-2 rounded-full bg-brand" aria-hidden />
            On call this week
          </p>
        </div>
      </div>
      <dl className="mt-5 divide-y text-[13px]">
        {[
          ["Notifications", "Alerts only"],
          ["Quiet hours", "10 PM to 7 AM"],
        ].map(([label, value]) => (
          <div key={label} className="flex justify-between py-2.5">
            <dt>{label}</dt>
            <dd className="text-muted-foreground">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/* ---------- The phone ---------- */

/**
 * Bezel and screen, without the edge. Plays its alert once `play` turns true; remount it (with a
 * new key) to play it again.
 */
export function PhoneBody({ play }: { play: boolean }) {
  const still = useReducedMotion();
  const idBase = React.useId();
  const [beat, setBeat] = React.useState(0);
  // The tab the visitor tapped; until then the script picks it.
  const [picked, setPicked] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!play || still) return;
    const ids = ORDER.map((ms, i) => window.setTimeout(() => setBeat(i + 1), ms));
    return () => ids.forEach((id) => window.clearTimeout(id));
  }, [play, still]);

  // Reduced motion: the finished conversation, no banner.
  const shown = still ? ORDER.length : beat;
  const tab = picked ?? (shown >= 2 ? "activity" : "home");
  const opened = shown >= 2 || picked === "activity";
  const banner = shown === 1 && picked === null;

  return (
    <div
      className="flex w-full flex-col rounded-[inherit] bg-muted p-2"
      style={{ maxWidth: PHONE.width, height: PHONE.height }}
    >
      <p className="sr-only">{DESCRIPTION}</p>
      <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-[36px] bg-background">
        <div aria-hidden className="flex h-11 shrink-0 items-center justify-between px-7 text-[13px] font-semibold tabular-nums">
          <span>9:41</span>
          <Battery />
        </div>

        <AnimatePresence>
          {banner && (
            <motion.button
              key="banner"
              type="button"
              onClick={() => setPicked("activity")}
              initial={{ opacity: 0, y: -24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -24, scale: 0.96 }}
              transition={{ type: "spring", visualDuration: 0.4, bounce: 0.25 }}
              className="absolute inset-x-2 top-10 z-20 flex gap-2.5 rounded-[20px] border bg-background/85 p-2.5 text-left shadow-lg shadow-black/10 backdrop-blur-xl"
            >
              <FrogAvatar className="size-9" />
              <span className="min-w-0 flex-1 text-[12px] leading-snug">
                <span className="flex items-baseline justify-between gap-2">
                  <span className="truncate font-semibold">Vulnfrog in #security-alerts</span>
                  <span className="shrink-0 text-[11px] text-muted-foreground">now</span>
                </span>
                <span className="mt-0.5 line-clamp-2 block">{ALERT.banner}</span>
              </span>
            </motion.button>
          )}
        </AnimatePresence>

        <div className="grid min-h-0 flex-1">
          <AnimatePresence initial={false}>
            <motion.div
              key={tab}
              role="tabpanel"
              id={`${idBase}-panel-${tab}`}
              aria-labelledby={`${idBase}-tab-${tab}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: still ? 0 : 0.25 }}
              className="min-h-0 [grid-area:1/1]"
            >
              {tab === "home" && <HomeScreen unread={shown >= 1 && !opened} onOpen={() => setPicked("activity")} />}
              {tab === "dms" && <DmScreen replied={shown >= 4} />}
              {tab === "activity" && <AlertScreen beat={shown} still={still} />}
              {tab === "you" && <YouScreen />}
            </motion.div>
          </AnimatePresence>
        </div>

        <TabBar
          items={TABS}
          value={tab}
          onChange={setPicked}
          label="Chat app sections"
          idBase={idBase}
          className="border-t px-3 pt-1.5"
        />
        <div aria-hidden className="mx-auto mt-1 mb-2 h-1 w-28 shrink-0 rounded-full bg-foreground/20" />
      </div>
    </div>
  );
}

/** The phone on its own, with the hero chat's glinting edge. */
export function AlertPhone({ play }: { play: boolean }) {
  return (
    <HoverBorderGradient
      as="div"
      containerClassName="w-full max-w-[322px] rounded-[44px] shadow-xl shadow-black/10 dark:shadow-black/40"
      className="w-full p-0"
    >
      <PhoneBody play={play} />
    </HoverBorderGradient>
  );
}
