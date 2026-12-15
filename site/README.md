# Vulnfrog Website (`site/`)

Source directory for the Vulnfrog website (`vulnfrog.com`): one static landing page, built with Next.js 16, React 19, Tailwind CSS v4 and shadcn/ui.

## Commands

Run these from `site/`, after `npm ci`.

| Command | What it does |
|---|---|
| `npm run dev` | Dev server on http://localhost:3000 |
| `npm run build` | Production build (the page is prerendered as static HTML) |
| `npm run lint` | ESLint |
| `npm test` | The frog physics test (Node's own test runner; needs Node 22.18 or newer) |

## Where things live

- **Page copy:** the arrays at the top of `app/page.tsx` (`CATCHES`, `PRINCIPLES`, `QUICKSTART`, `FOOTER_COLUMNS` and the rest).
- **Links and the setup prompt:** `lib/site.ts` (`REPO_URL`, `DOCS_URL`, `SETUP_PROMPT`).
- **The pinned demo:** `components/hero-stage.tsx` keeps the chat (`hero-demo.tsx`) on screen while the use cases scroll past, then turns it into the phone alert (`alert-phone.tsx`).
- **The footer frogs:** `components/ui/frog-footer.tsx`, with the 3D frog in `ai-agent-mascot.tsx` (three.js, loaded only once the footer is near) and the physics in `lib/frog-physics.ts`.
- **Scroll reveals:** elements marked `data-reveal` fade in via `components/reveal-on-scroll.tsx` and the rules in `app/globals.css`.

## Notes for contributors

- Changes confined to `site/**` automatically skip Go and Docker CI builds while keeping required PR checks green.
- Short-domain install entrypoints (`https://vulnfrog.com/install.sh`, `/install.ps1`, and `/setup.md`) are routed at the Cloudflare edge by `vulnfrog-infra`; keep those three root paths unreserved.
- The `main` branch enforces signed commits (`git commit -S`).
- This Next.js version differs from older ones. Read the guides in `node_modules/next/dist/docs/` before changing Next-specific code (see `AGENTS.md`).
- Page copy uses no em dashes.
