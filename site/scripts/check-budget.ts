// Build checks (docs/08) on the generated site, run by `pnpm verify` after generate:
//  1. Initial JS budget: scripts the page loads up front (entry + modulepreloads),
//     gzipped, must stay under ~150 KB. On-demand chunks (e.g. GSAP) don't count.
//  2. No-JS content: the static HTML itself contains the core facts, so the page works
//     without JavaScript and crawlers see everything.
// Usage: node scripts/check-budget.ts [publicDir]   (exit 1 on any failure)
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { gzipSync } from 'node:zlib'
import { parse } from 'yaml'
import type { z } from 'zod'
import { contentFiles } from '../schema/content.ts'

export const INITIAL_JS_BUDGET = 150 * 1024

/** JS the page loads before it can run: module entry scripts and modulepreloads. */
export function initialScripts(html: string): string[] {
  const urls = [
    ...html.matchAll(/<script[^>]*type="module"[^>]*src="([^"]+)"/g),
    ...html.matchAll(/<link[^>]*rel="modulepreload"[^>]*href="([^"]+)"/g),
  ].map((m) => m[1]!)
  return [...new Set(urls)]
}

/** The page's readable text: scripts, styles and tags removed, entities decoded. */
export function visibleText(html: string): string {
  return html
    .replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
}

export function missingPhrases(html: string, phrases: string[]): string[] {
  const text = visibleText(html)
  return phrases.filter((p) => !text.includes(p))
}

// CLI: only when run directly, not when imported by tests.
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const site = fileURLToPath(new URL('..', import.meta.url))
  const dir = process.argv[2] ?? join(site, '.output/public')
  const html = readFileSync(join(dir, 'index.html'), 'utf8')
  const load = <N extends keyof typeof contentFiles>(name: N) =>
    contentFiles[name].parse(parse(readFileSync(join(site, 'content', name), 'utf8'))) as z.infer<
      (typeof contentFiles)[N]
    >
  let failed = false

  const scripts = initialScripts(html)
  const bytes = scripts.reduce((sum, src) => sum + gzipSync(readFileSync(join(dir, src))).length, 0)
  const ok = bytes <= INITIAL_JS_BUDGET && scripts.length > 0
  failed ||= !ok
  console.log(
    `${ok ? '✔' : '✖'} initial JS: ${(bytes / 1024).toFixed(1)} KB gzip in ${scripts.length} file(s) (budget ${INITIAL_JS_BUDGET / 1024} KB)`,
  )

  const profile = load('profile.yaml')
  const { roles } = load('experience.yaml')
  const { groups } = load('skills.yaml')
  const { education } = load('education.yaml')
  const phrases = [
    profile.name,
    profile.headline,
    profile.email,
    ...roles.map((r) => r.title),
    ...roles.flatMap((r) => r.bullets.map((b) => b.text)),
    ...groups.map((g) => g.label),
    ...education.map((e) => e.degree),
  ]
  const missing = missingPhrases(html, phrases)
  failed ||= missing.length > 0
  console.log(
    `${missing.length ? '✖' : '✔'} no-JS content: ${phrases.length - missing.length}/${phrases.length} core phrases in the static HTML`,
  )
  for (const m of missing) console.error(`  missing: ${m}`)
  process.exit(failed ? 1 : 0)
}
