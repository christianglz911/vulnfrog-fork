import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { BentoFeatures, type BentoFeature } from "@/components/ui/animated-bento-features";
import { FaqAccordion, type FaqItem } from "@/components/ui/cue-split-panel-image-synced-faq-features";
import { FrogFooter, type FooterColumn } from "@/components/ui/frog-footer";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CopyPromptButton } from "@/components/copy-prompt-button";
import { HeroStage } from "@/components/hero-stage";
import { GitHubMark, HarnessLogos } from "@/components/logos";
import { MobileNav } from "@/components/mobile-nav";
import { RevealOnScroll } from "@/components/reveal-on-scroll";
import { Tags } from "@/components/tags";
import { ThemeToggle } from "@/components/theme-toggle";
import { DOCS_URL, REPO_URL, SETUP_PROMPT } from "@/lib/site";
import { cn } from "@/lib/utils";

/* ---------- Page copy. Plain English first, the real terms in `tags`. ---------- */

/** Header links, in page order. Each id is set on its section below. */
const NAV = [
  { id: "use-cases", label: "Use cases" },
  { id: "what-it-catches", label: "What it catches" },
  { id: "trust", label: "Trust" },
  { id: "get-started", label: "Get started" },
];

const EXAMPLE_QUESTIONS = [
  "Which servers are open to the internet?",
  "Are any certificates expiring this month?",
  "What changed on web-01 since Tuesday?",
  "Show our NIST 800-53 gaps.",
];

// `art` picks each card's animation in the bento grid.
// Order sets the layout on wide screens: the 2nd and 3rd cards are the narrow ones (see SPANS in animated-bento-features).
const CATCHES: BentoFeature[] = [
  {
    art: "paths",
    title: "Doors left open",
    body: "Connects the dots: a public Docker port next to a privileged container is one serious problem, not two small ones.",
    tags: ["attack paths", "Security Context Graph"],
  },
  {
    art: "risk",
    title: "Known bugs in your software",
    body: "Checks every installed package against public vulnerability lists and pushes the ones attackers actually use to the top.",
    tags: ["CVE", "CISA KEV", "EPSS", "OSV"],
  },
  {
    art: "tripwire",
    title: "Tripwires",
    body: "Plant decoy files. If anyone touches one, you know.",
    tags: ["canary files", "FIM"],
  },
  {
    art: "runtime",
    title: "Attacks in progress",
    body: "Spots reverse shells, container escapes, crypto miners, and privilege grabs as they happen.",
    tags: ["eBPF", "MITRE ATT&CK"],
  },
  {
    art: "audit",
    title: "Audit paperwork",
    body: "Maps your servers to the controls auditors ask about and exports the evidence.",
    tags: ["NIST 800-53", "FedRAMP", "STIG", "OSCAL"],
  },
  {
    art: "crypto",
    title: "Encryption health",
    body: "Lists every certificate and cipher in use and whether it's ready for quantum-safe crypto.",
    tags: ["CBOM", "TLS", "PQC"],
  },
];

const PRINCIPLES: FaqItem[] = [
  {
    title: "Look, don't touch.",
    body: "The agent on your servers only reports. It takes no commands, opens no ports, and changes nothing.",
  },
  {
    title: "Yours, end to end.",
    body: "Your server, your database, your logs. No SaaS and no telemetry.",
  },
  {
    title: "Every change on the record.",
    body: "Every write is logged with who made it, how, and what changed.",
    tags: ["append-only audit log"],
  },
  {
    title: "Locked down by default.",
    body: "Sign in with your company login, give each person only the access they need, and run on certified cryptography.",
    tags: ["OAuth 2.1", "OIDC SSO", "RBAC", "FIPS 140-3"],
  },
  {
    title: "Why no dashboard?",
    body: "You already have one: the chat window your agent lives in.",
  },
];

const AGENTS = "Claude Code, Codex, Cursor, Antigravity, OpenCode";

/** The "try it yourself" terminal. The Copy button copies just the commands. */
const QUICKSTART = [
  { note: "Install Vulnfrog", cmd: "curl -fsSL https://vulnfrog.com/install.sh | sh" },
  { note: "Start it with a sample fleet", cmd: "vulnfrog serve --demo" },
  { note: "Ask about a real CVE", cmd: "vulnfrog triage CVE-2024-6387" },
];

const GET_STARTED_FACTS = ["Linux, Docker, or a fresh VPS", "No account needed", "Free and open source"];

const doc = (file: string) => `${REPO_URL}/blob/main/docs/${file}`;
const FOOTER_COLUMNS: FooterColumn[] = [
  { title: "On this page", links: NAV.map((item) => ({ label: item.label, href: `#${item.id}` })) },
  {
    title: "Docs",
    links: [
      { label: "Quickstart", href: doc("QUICKSTART.md") },
      { label: "Setup", href: doc("SETUP.md") },
      { label: "Operations", href: doc("OPERATIONS.md") },
      { label: "Authentication", href: doc("AUTHENTICATION.md") },
      { label: "All docs", href: DOCS_URL },
    ],
  },
  {
    title: "Project",
    links: [
      { label: "GitHub", href: REPO_URL },
      { label: "Releases", href: `${REPO_URL}/releases` },
      { label: "Issues", href: `${REPO_URL}/issues` },
      { label: "License", href: `${REPO_URL}/blob/main/LICENSE` },
    ],
  },
];

/* ---------- Small pieces ---------- */

function SectionHeading({ eyebrow, title, body }: { eyebrow: string; title: string; body?: string }) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <p data-reveal className="text-sm font-medium text-brand">{eyebrow}</p>
      <h2 data-reveal className="mt-2 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{title}</h2>
      {body && <p data-reveal className="mt-4 text-lg text-pretty text-muted-foreground">{body}</p>}
    </div>
  );
}

/** The repo link as a button. The arrow says it takes you off the site. */
function GitHubButton({ className }: { className?: string }) {
  return (
    <a href={REPO_URL} className={cn(buttonVariants({ variant: "outline" }), "gap-1.5 rounded-lg px-2.5", className)}>
      <GitHubMark className="size-4" />
      View on GitHub
      <ArrowUpRight aria-hidden className="size-3.5 text-muted-foreground" />
    </a>
  );
}

/** The use cases' eyebrow and title, matching "Get started" below. */
const eyebrow = "font-mono text-xs font-bold tracking-tight text-brand uppercase";
const useCaseTitle = "mt-3 text-3xl font-semibold tracking-tight text-balance sm:text-4xl";
/** Get started's tab panels: one min height, so switching tabs doesn't move the page. */
const tabPanel = "flex min-h-90 flex-col text-base sm:min-h-80";

/* ---------- Page ---------- */

export default function Home() {
  return (
    <>
      {/* Header and hero play in on load (data-enter, ordered by --i); later sections as they scroll in (data-reveal). */}
      <header
        data-enter
        className="sticky top-0 z-20 border-b bg-background/80 backdrop-blur [--enter-blur:0px] [--enter-y:-12px]"
      >
        <nav className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2 font-semibold">
            <Image src="/vulnfrog-mark.png" alt="" width={28} height={28} preload />
            Vulnfrog
          </Link>
          {/* Section links: inline from lg up, in the MobileNav menu below that. */}
          <ul className="hidden items-center text-sm lg:flex">
            {NAV.map((item) => (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  className="rounded-md px-3 py-1.5 text-muted-foreground hover:text-foreground"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-1 text-sm">
            <ThemeToggle />
            {/* Docs and GitHub: here from sm up; on phones, at the foot of the menu. */}
            <a href={DOCS_URL} className="hidden rounded-md px-3 py-1.5 text-muted-foreground hover:text-foreground sm:block">
              Docs
            </a>
            <GitHubButton className="ms-1 hidden sm:inline-flex" />
            <MobileNav
              items={NAV}
              footer={
                <div className="grid gap-3">
                  <a href={DOCS_URL} className={cn(buttonVariants(), "h-11 rounded-lg text-base hover:bg-brand")}>
                    Read the docs <ArrowRight />
                  </a>
                  <GitHubButton className="h-11 text-base" />
                </div>
              }
            />
          </div>
        </nav>
      </header>

      <main className="flex-1">
        {/* Hero and the two use cases: on big screens one pinned stage, where the hero's chat
            turns into a phone (components/hero-stage.tsx). */}
        <HeroStage
          hero={
            <>
              <h1 data-enter className="text-4xl font-semibold tracking-tight text-balance [--i:1] sm:text-5xl xl:text-6xl">
                Built to catch threats. <span className="text-brand">Designed for your agents.</span>
              </h1>
              <p data-enter className="mt-6 max-w-xl text-lg text-pretty text-muted-foreground [--i:2]">
                Vulnfrog turns your servers, configurations, and runtime activity into live context your
                AI agents can query and act on. Everything you need to secure production, right where you
                already work.
              </p>
              <div data-enter className="mt-8 flex flex-wrap items-center gap-3 [--i:3]">
                <a href={DOCS_URL} className={cn(buttonVariants(), "h-11 rounded-xl px-5 text-[15px] hover:bg-brand")}>
                  Read the docs <ArrowRight />
                </a>
                <CopyPromptButton className="h-11 rounded-xl px-4 text-[15px]" />
              </div>
              <p data-enter className="mt-5 text-sm text-muted-foreground [--i:4]">
                Open source · Apache-2.0 · Self-hosted · Zero telemetry
              </p>
            </>
          }
          ask={
            <div>
              <p className={eyebrow}>01 · When you&apos;re curious</p>
              <h2 className={useCaseTitle}>Ask your fleet anything.</h2>
              <p className="mt-3 text-lg text-pretty text-muted-foreground">
                Type a question the way you&apos;d ask a teammate. Your agent looks it up in Vulnfrog and
                answers with real facts from your servers.
              </p>
              <ul className="mt-6 flex flex-wrap gap-2">
                {EXAMPLE_QUESTIONS.map((q) => (
                  <li key={q} className="rounded-2xl rounded-bl-md bg-background px-3.5 py-1.5 text-sm">
                    {q}
                  </li>
                ))}
              </ul>
              <p className="mt-6 text-sm text-muted-foreground">
                Works with {AGENTS}, or the <code className="font-mono text-foreground">vulnfrog</code> CLI.
              </p>
              <Tags items={["MCP", "Streamable HTTP", "stdio bridge"]} className="mt-3" />
            </div>
          }
          alert={
            <div>
              <p className={eyebrow}>02 · When it&apos;s urgent</p>
              <h2 className={useCaseTitle}>Get woken up when it matters.</h2>
              <p className="mt-3 text-lg text-pretty text-muted-foreground">
                When Vulnfrog sees a real exposure or a live attack, it wakes an agent to look into it or
                pings your team. Quiet the rest of the time.
              </p>
              <dl className="mt-6 space-y-4">
                <div>
                  <dt className="text-sm font-medium">Wake an agent</dt>
                  <dd className="mt-1 text-muted-foreground">
                    Hermes, OpenClaw, or any agent webhook. Each one gets a 15-minute, read-only pass to
                    investigate.
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium">Ping your team</dt>
                  <dd className="mt-1 text-muted-foreground">Slack, Discord, Telegram, PagerDuty, or email.</dd>
                </div>
              </dl>
              <Tags items={["KEV promotion", "EPSS spike", "runtime alert", "read-only MCP token"]} className="mt-6" />
            </div>
          }
          next={
            // What it catches: animated bento grid, sliding up over the stage
            <BentoFeatures
              id="what-it-catches"
              className="scroll-mt-14"
              eyebrow="What it catches"
              heading="The problems that actually get servers broken into."
              body="Every finding comes with what you need to judge it: can an attacker reach it, is anyone exploiting it, and what's the smallest fix."
              features={CATCHES}
            />
          }
        />

        {/* Trust: split-panel accordion */}
        <FaqAccordion
          id="trust"
          className="scroll-mt-14"
          eyebrow="Built to be trusted"
          heading="Safe to point at production."
          items={PRINCIPLES}
        />

        {/* Get started */}
        <section id="get-started" className="mx-auto max-w-6xl scroll-mt-14 px-4 py-20 sm:px-6">
          <SectionHeading
            eyebrow="Get started"
            title="Up and running in two minutes."
            body="Let your agent set it up, or run three commands yourself."
          />

          <div
            data-reveal
            className="relative mx-auto mt-12 max-w-3xl overflow-hidden rounded-3xl border bg-card shadow-[0_24px_60px_-32px_rgba(0,0,0,.35)]"
          >
            {/* A soft brand glow in the corner. */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_70%_at_0%_0%,color-mix(in_srgb,var(--brand)_12%,transparent),transparent)]"
            />

            {/* The prompt is the main way in; doing it by hand is the second tab. */}
            <Tabs defaultValue="agent" className="relative gap-6 p-6 sm:p-8 lg:p-10">
              <TabsList className="w-full group-data-horizontal/tabs:h-10 sm:w-fit">
                <TabsTrigger value="agent" className="px-3">
                  Quick start prompt
                </TabsTrigger>
                <TabsTrigger value="manual" className="px-3">
                  Or try it yourself
                </TabsTrigger>
              </TabsList>

              <TabsContent value="agent" className={tabPanel}>
                <p className="text-pretty text-muted-foreground">
                  Paste this into Claude Code, Codex, Cursor, or the agent you already use. It reads the setup guide
                  and walks you through the rest.
                </p>
                {/* Looks like a chat box, so it's clear where the prompt goes. */}
                <div className="mt-5 flex flex-1 flex-col justify-between gap-6 rounded-2xl border bg-background p-4 shadow-sm sm:p-5">
                  <p className="font-mono text-sm leading-relaxed break-words">{SETUP_PROMPT}</p>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <HarnessLogos />
                    <CopyPromptButton
                      label="Copy quick start prompt"
                      showLogos={false}
                      variant="default"
                      className="h-10 gap-2 rounded-lg px-4"
                    />
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="manual" className={tabPanel}>
                <p className="text-pretty text-muted-foreground">
                  Demo mode loads a sample fleet, so you can poke around before you touch a real server.
                </p>
                {/* Terminal: dark in both themes. */}
                <div className="mt-5 flex flex-1 flex-col overflow-hidden rounded-2xl bg-neutral-950 text-neutral-100 ring-1 ring-black/5 dark:ring-white/10">
                  <div className="flex items-center gap-2 border-b border-white/10 py-2 pr-2 pl-4">
                    <span aria-hidden className="flex gap-1.5">
                      <span className="size-2.5 rounded-full bg-white/15" />
                      <span className="size-2.5 rounded-full bg-white/15" />
                      <span className="size-2.5 rounded-full bg-white/15" />
                    </span>
                    <span className="ml-2 font-mono text-xs text-neutral-500">bash</span>
                    <CopyPromptButton
                      text={QUICKSTART.map((s) => s.cmd).join("\n")}
                      label="Copy"
                      showLogos={false}
                      variant="ghost"
                      className="ml-auto h-7 gap-1.5 px-2 text-xs text-neutral-400 hover:bg-white/10 hover:text-white dark:hover:bg-white/10"
                    />
                  </div>
                  <pre className="flex-1 overflow-x-auto p-4 font-mono text-[13px] leading-6 sm:p-5">
                    {QUICKSTART.map((s, i) => (
                      <span key={s.cmd} className={cn("block", i > 0 && "mt-3")}>
                        <span className="block text-neutral-500 select-none">
                          # {i + 1}. {s.note}
                        </span>
                        <span className="block">
                          <span className="text-brand select-none">$ </span>
                          {s.cmd}
                        </span>
                      </span>
                    ))}
                  </pre>
                </div>
              </TabsContent>
            </Tabs>

            <div className="relative flex flex-col gap-4 border-t px-6 py-5 text-sm sm:px-8 md:flex-row md:items-center md:justify-between lg:px-10">
              <ul className="flex flex-wrap gap-x-6 gap-y-2 text-muted-foreground">
                {GET_STARTED_FACTS.map((fact) => (
                  <li key={fact} className="flex items-center gap-2">
                    <Check aria-hidden className="size-4 text-brand" />
                    {fact}
                  </li>
                ))}
              </ul>
              <a href={DOCS_URL} className="inline-flex shrink-0 items-center gap-1.5 font-medium whitespace-nowrap hover:text-brand">
                Full setup steps in the docs
                <ArrowRight aria-hidden className="size-4" />
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* Footer: links, a giant wordmark, and the hero's frogs dropping in to play with. */}
      <FrogFooter
        name="Vulnfrog"
        tagline="Open-source security for your Linux servers, built for AI agents."
        columns={FOOTER_COLUMNS}
        note="Vulnfrog is open source under Apache-2.0."
      />
      <RevealOnScroll />
    </>
  );
}
