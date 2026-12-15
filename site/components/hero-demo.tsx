"use client";

import * as React from "react";

import { HoverBorderGradient } from "@/components/ui/hover-border-gradient";
import { PromptBar } from "@/components/ui/prompt-bar";
import { useReducedMotion } from "@/lib/use-media-query";
import { cn } from "@/lib/utils";

/* ---------- The script ---------- */

type Scene = {
  question: string;
  tools: string[];
  answer: string;
};

// Demo fleet: host names are made up; the OpenSSH facts are real.
const SCENES: Scene[] = [
  {
    question: "Are we vulnerable to CVE-2024-6387?",
    tools: ["assess_cve", "get_attack_paths"],
    answer: [
      "Yes, 2 of your 14 servers.",
      "• web-01 and web-03 run OpenSSH 9.6p1, and port 22 is open to the internet.",
      "• No sign anyone is exploiting it yet.",
      "• Fix: upgrade openssh-server to 9.8p1. Until then, set LoginGraceTime 0.",
    ].join("\n"),
  },
  {
    question: "Is anyone attacking us right now?",
    tools: ["get_runtime_summary", "query_runtime_events"],
    answer: [
      "No. All quiet for the last 24 hours.",
      "• No reverse shells, container escapes, or privilege grabs on any server.",
      "• Every canary file is untouched.",
    ].join("\n"),
  },
  {
    question: "Which servers are open to the internet?",
    tools: ["get_attack_surface"],
    answer: [
      "3 of your 14 servers.",
      "• web-01 and web-03: SSH and HTTPS, as expected.",
      "• db-02: Postgres (5432) is open to everyone. Close it first. Only web-01 and web-03 need it.",
    ].join("\n"),
  },
];

const DESCRIPTION =
  'Demo: an engineer asks their AI agent "Are we vulnerable to CVE-2024-6387?". The agent checks Vulnfrog, finds 2 exposed servers, and answers with the fix. It then checks for live attacks (all clear) and for servers open to the internet (one risky database port).';

/** Milliseconds for each beat of a scene. */
const MS = {
  start: 500, perKey: 45, beforeSend: 500, beforeThink: 400,
  beforeTool: 600, perTool: 500, think: 2600, beforeAnswer: 900,
  perChar: 16, hold: 3800, fade: 600,
};

function timings(s: Scene) {
  const sent = MS.start + s.question.length * MS.perKey + MS.beforeSend;
  const think = sent + MS.beforeThink;
  const answer = think + MS.think + MS.beforeAnswer;
  const typed = answer + s.answer.length * MS.perChar;
  const fade = typed + MS.hold;
  return { sent, think, answer, typed, fade, end: fade + MS.fade };
}

const TIMES = SCENES.map(timings);
const LOOP = TIMES.reduce((sum, t) => sum + t.end, 0);
/** The still frame for reduced motion: the first scene, fully answered. */
const POSTER = TIMES[0].fade - 1;

/** Everything on screen at a moment in the loop. */
function frameAt(time: number) {
  let t = time % LOOP;
  let i = 0;
  while (i < SCENES.length - 1 && t >= TIMES[i].end) t -= TIMES[i++].end;
  const s = SCENES[i];
  const m = TIMES[i];
  const keys = Math.max(0, Math.floor((t - MS.start) / MS.perKey));
  return {
    scene: s,
    prompt: t < m.sent ? s.question.slice(0, keys) : "",
    sent: t >= m.sent,
    thinking: t >= m.think && t < m.answer,
    tools: s.tools.filter((_, k) => t >= m.think + MS.beforeTool + k * MS.perTool),
    answer: t < m.answer ? "" : s.answer.slice(0, Math.floor((t - m.answer) / MS.perChar)),
    typing: t >= m.answer && t < m.typed,
    faded: t >= m.fade,
  };
}

/* ---------- Playback ---------- */

const CHIPS = ["Vulnfrog MCP"];

/**
 * The chat window's contents, playing the script on a loop while on screen and `active`.
 * Reduced motion shows one still frame. HeroDemo gives it its edge; components/hero-stage.tsx
 * puts it in the frame that turns into a phone.
 */
export function ChatDemo({ active = true }: { active?: boolean }) {
  const reduced = useReducedMotion();
  const [time, setTime] = React.useState(0);
  const [onScreen, setOnScreen] = React.useState(true);
  const stage = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  React.useEffect(() => {
    if (reduced || !active || !onScreen) return;
    let last = performance.now();
    const id = window.setInterval(() => {
      const now = performance.now();
      // Capped, so a long-backgrounded tab picks up near where it left off.
      const step = Math.min(now - last, 1000);
      last = now;
      setTime((t) => (t + step) % LOOP);
    }, 40);
    return () => window.clearInterval(id);
  }, [reduced, active, onScreen]);

  const f = frameAt(reduced ? POSTER : time);
  const enter = "animate-in fade-in slide-in-from-bottom-1 duration-300 motion-reduce:animate-none";

  return (
    <>
      <p className="sr-only">{DESCRIPTION}</p>
      <div className="flex items-center gap-2 border-b px-4 py-2.5 text-xs text-muted-foreground">
        <span className="flex gap-1.5" aria-hidden>
          <span className="size-2.5 rounded-full bg-[#ff5f57]" />
          <span className="size-2.5 rounded-full bg-[#febc2e]" />
          <span className="size-2.5 rounded-full bg-[#28c840]" />
        </span>
        <span className="ms-2 flex items-center gap-1.5 truncate">
          <span className="size-1.5 shrink-0 rounded-full bg-brand" aria-hidden />
          Your agent, connected to Vulnfrog MCP
        </span>
      </div>

      {/* A regular chat: the question on the right, then the agent's tool calls and answer. */}
      <div
        ref={stage}
        aria-hidden
        className={cn("h-[340px] px-4 py-5 transition-opacity duration-500 sm:h-[320px] sm:px-6", f.faded && "opacity-0")}
      >
        <div className="flex min-h-11 justify-end">
          {f.sent && (
            <p className={cn("max-w-[85%] rounded-2xl rounded-br-md bg-muted px-4 py-2.5 text-[15px]", enter)}>
              {f.scene.question}
            </p>
          )}
        </div>

        <div className="mt-5 flex min-h-6 flex-wrap items-center gap-1.5">
          {f.tools.map((tool) => (
            <span
              key={tool}
              className={cn("max-w-full rounded-md border border-brand/30 break-all bg-brand/10 px-2 py-0.5 font-mono text-xs text-brand", enter)}
            >
              {tool}
            </span>
          ))}
          {f.thinking && <span className="animate-pulse text-sm text-muted-foreground motion-reduce:animate-none">Thinking…</span>}
        </div>

        <p className="mt-3 whitespace-pre-line text-[14px] leading-relaxed sm:text-[15px]">
          {f.answer}
          {f.typing && <span className="ms-0.5 inline-block h-4 w-1.5 translate-y-0.5 animate-pulse bg-brand" />}
        </p>
      </div>

      <div inert className="border-t p-3 sm:p-4">
        <PromptBar value={f.prompt} placeholder="Ask about your servers…" chips={CHIPS} maxRows={3} />
      </div>
    </>
  );
}

/** The chat window on its own, with its glinting edge. */
export function HeroDemo() {
  return (
    <HoverBorderGradient
      as="div"
      containerClassName="w-full rounded-2xl shadow-xl shadow-black/5 dark:shadow-black/40"
      className="w-full overflow-hidden px-0 py-0 text-left"
    >
      <ChatDemo />
    </HoverBorderGradient>
  );
}
