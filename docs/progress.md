# Progress (agents: update after every approved chunk)

**Current phase:** 1 — Website
**Current chunk:** W0.2 (in progress)
**Done:** docs pack added; docs review fixes (D13–D16); W0.1 Nuxt 4 scaffold in `site/` (strict TS, pnpm 12.23.0 pinned, minimal page).
**Next:** W0.2 Dockerfile + docker-compose dev service.
**Working commands:** in `site/`: `npx pnpm@12.23.0 install`, `npx pnpm@12.23.0 dev` (http://localhost:3000), `npx pnpm@12.23.0 generate` (static output in `.output/public/`). pnpm is not installed globally on the owner's Mac; corepack's pnpm cache is broken there, so use npx until Docker (W0.2).
**Open questions for owner:**
- Branch strategy: `v2` is an orphan branch (no shared history with `master`/`main`). `master` holds an older site (`src/`, `package.json`, Tailwind config) plus the profile `README.md`. How should `v2` land: replace the old site on `master` while keeping `README.md`, or stay on a separate branch/repo? Blocks the first deploy, not W0.1.
**Deferred decisions:** hosting; featured projects/case studies; optional photo; analytics; whether to publish the resume PDF (see decisions D9); confidentiality review of architecture-map labels; AI crawler policy (S1).
