# Working protocol (applies to every agent, every phase)

## The chunk rule
- One idea per chunk. <=200 changed lines (excluding lockfiles and generated files). <=3 files (typically 2 source + 1 test).
- Verifiable on its own (a command or a visible result proves it).
- No speculative code, no "while I'm here" changes, no new dependency without asking.
- If a chunk grows past the limit, split it and say so.
- Scaffold exception (W0.1 only): config boilerplate created by the official Nuxt starter (`package.json`, `nuxt.config.ts`, `tsconfig.json`, `.gitignore`, the lockfile) counts as generated and does not count toward the 3-file limit. Hand-written changes still count toward the 200-line limit, and the report lists every file anyway.

## Loop
1. Announce the chunk ID and goal in one sentence (from `07-chunk-backlog.md`).
2. Implement only that.
3. Run the verify commands; capture real output.
4. Send the **chunk report** below.
5. **STOP.** Wait for "approved" (or change requests). Do not begin the next chunk.
6. After approval: update `docs/progress.md`, commit (one chunk = one commit, message `W1.2: add theme tokens`), then propose the next chunk.

## Chunk report (use exactly this)
```
CHUNK <id> — <title>
What and why: 2–4 plain sentences, no jargon without explanation.
Files changed: path (+added/-removed lines) …
Read in this order: 1) … 2) …  (what to look for in each)
How the pieces connect: short paragraph or tiny diagram, incl. what earlier chunks it relies on.
Decisions I made: … (anything the owner might disagree with)
Verify: commands, expected output, and the ACTUAL output pasted.
See it: how to view the result (URL, screenshot path).
Questions for you: … (or "none")
Next chunk preview: <id> — <title>, what it will add.
```
The owner is learning from these reports; assume a smart reader who has not seen the code.

## Branching and commits
The repo's default branch is `main`: it holds the current live site, and its `deploy.yml` publishes to GitHub Pages (dsoumyajit.in) on every push to `main`. Never push to `main` without the owner's explicit go-ahead. `master` is a 2022 legacy branch, not used. Work happens on `v2`, an orphan branch that shares no history with `main`; `v2` becomes the new `main` once the site is ready (D23, done in W8.3). Protect the release branch after the first deploy; work on `chunk/<id>` branches or commit directly to `v2` before deploy, as the owner prefers. Conventional, small commits.

## Honesty rules
Do not mark a chunk done if verification failed. Do not paraphrase failing output as success. If you could not run something, say exactly what and why. If you disagree with a spec, say so before building.

## Handoff
`docs/progress.md` must always let a different agent resume cold: current chunk, done list, next chunk, open questions, commands that work.

## Skills / agent-specific features
Optional. Nothing in this project requires them; rules live in AGENTS.md and automated gates (08) so any agent behaves the same. Agent-specific helpers (Claude skills, Gemini extensions) may be added later but must not hold the only copy of a rule.
