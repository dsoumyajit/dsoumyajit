# Decisions log

- D1 Concept: "Mission Control" (rocket theme from logo, architecture flight-path map, later AI assistant).
- D2 Personas: recruiter, hiring manager, engineer, explorer (default).
- D3 Personalization: greet/reorder/highlight/restyle only; content static. Personal links are self-contained query params (`?for=&as=`); no company list in repo.
- D4 Intro ~4s with Skip on every load; nothing remembered.
- D5 Order: website -> deploy stage 1 -> SEO -> assistant -> MCP.
- D6 Stack: Nuxt 4 static, Tailwind, GSAP, Canvas, SVG map, YAML+Zod, Vitest/Playwright/Lighthouse, pnpm, Docker.
- D7 Repo: existing `dsoumyajit/dsoumyajit`; root README untouched; app in `site/`; docs in `docs/`.
- D8 Agent-agnostic: AGENTS.md canonical; CLAUDE.md/GEMINI.md pointers; automated gates, no reliance on agent-specific skills.
- D9 Public repo: phone number removed from docs/resume.md. The resume PDF is NOT in the pack because it contains the phone number; decide later whether to publish a phone-free PDF for the site.
- D10 Phase 1 uses resume content only; projects/case studies later; no photo yet (slot reserved).
- D11 Hosting undecided (Cloudflare Pages vs Oracle VM vs other).
- D12 Development model: Claude Opus (owner's choice); any agent allowed.
- D13 Protocol: the W0.1 scaffold exception applies to config boilerplate from the official Nuxt starter (it does not count toward the 3-file limit; it does count toward the 200-line limit for hand-written lines).
- D14 Personas never move sections. They change the greeting, highlights, the map tour and a "Start here" quick-nav order. Reason: CSS `order` breaks keyboard and screen-reader order (WCAG 2.4.3, 1.3.2) and moving sections after load causes layout shift.
- D15 Contrast: text pairs are ink/muted/accent on bg/surface (AA 4.5:1); glow is decorative only. Dawn muted changed #6B7280 -> #636B78 (4.47 -> 4.97:1).
- D16 Day-part hours are half-open [start, end); the platform-integrations map node is `owned` (Meta), with the guidance of other platforms stated in its blurb.
- D17 Dev deps: `typescript@^6` (pinned below 7: TypeScript 7.0 breaks vue-tsc) and `vue-tsc` for type checking; owner approved.
- D18 Docker dev image pinned to `node:26-slim` (Debian); corepack@0.36.0 installed from npm because Node 25+ no longer bundles it.
