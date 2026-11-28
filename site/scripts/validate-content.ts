// Content gate (docs/03, docs/08): run by `pnpm validate` inside `pnpm verify`.
// Checks every file in site/content/ against its schema, the links between files,
// and scans the raw text (comments too) for anything that looks like a phone number.
// Usage: node scripts/validate-content.ts [contentDir]   (exit 1 on any problem)
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parse } from 'yaml'
import type { z } from 'zod'
import { contentFiles } from '../schema/content.ts'

type FileName = keyof typeof contentFiles
/** May be absent (docs/01: projects come later; changelog is optional). */
const OPTIONAL: FileName[] = ['projects.yaml', 'changelog.yaml']

/**
 * Phone-like: a run of digits, spaces, dots, dashes, parentheses (optionally starting
 * with +) on one line that contains 10 or more digits. ISO dates (2023-07, 2026-11-28)
 * are blanked first so two dates side by side don't add up. Years, year ranges
 * ("2019 – 2023") and figures like "30–40 MB" have far fewer digits per run.
 */
export function findPhoneNumbers(text: string): string[] {
  const withoutDates = text.replace(/\b\d{4}-(0[1-9]|1[0-2])(-\d{2})?\b/g, ' ')
  const runs = withoutDates.match(/\+?\(?\d[\d \t().-]{6,}\d/g) ?? []
  return runs.filter((run) => (run.match(/\d/g) ?? []).length >= 10).map((r) => r.trim())
}

export function validateContent(dir: string): string[] {
  const problems: string[] = []
  const data: Partial<Record<FileName, unknown>> = {}

  for (const name of readdirSync(dir).filter((f) => /\.ya?ml$/.test(f))) {
    if (!(name in contentFiles)) problems.push(`${name}: unknown content file (typo?)`)
  }

  for (const name of Object.keys(contentFiles) as FileName[]) {
    const path = join(dir, name)
    if (!existsSync(path)) {
      if (!OPTIONAL.includes(name)) problems.push(`${name}: missing`)
      continue
    }
    const raw = readFileSync(path, 'utf8')
    for (const phone of findPhoneNumbers(raw)) {
      problems.push(`${name}: looks like a phone number: "${phone}" (public repo, D9)`)
    }
    let parsed: unknown
    try {
      parsed = parse(raw)
    } catch (error) {
      problems.push(`${name}: invalid YAML: ${(error as Error).message.split('\n')[0]}`)
      continue
    }
    const result = contentFiles[name].safeParse(parsed)
    if (!result.success) {
      for (const i of result.error.issues)
        problems.push(`${name}: ${i.path.join('.')}: ${i.message}`)
      continue
    }
    data[name] = result.data
  }

  problems.push(...checkLinks(data))
  return problems
}

/** Ids that one file uses must exist in the file that defines them. */
function checkLinks(data: Partial<Record<FileName, unknown>>): string[] {
  const exp = data['experience.yaml'] as z.infer<(typeof contentFiles)['experience.yaml']>
  if (!exp) return [] // already reported as missing or invalid
  const problems: string[] = []
  const roleIds = new Set(exp.roles.map((r) => r.id))
  const statIds = new Set(exp.stats.map((s) => s.id))
  const need = (ok: boolean, message: string) => ok || problems.push(message)

  for (const stat of exp.stats) {
    need(
      roleIds.has(stat.source),
      `experience.yaml: stat "${stat.id}": unknown source role "${stat.source}"`,
    )
    const listed = exp.roles.find((r) => r.id === stat.source)?.stats ?? []
    need(
      listed.includes(stat.id),
      `experience.yaml: stat "${stat.id}" is not listed in role "${stat.source}"`,
    )
  }
  for (const role of exp.roles) {
    for (const id of role.stats ?? [])
      need(statIds.has(id), `experience.yaml: role "${role.id}": unknown stat "${id}"`)
  }
  const map = data['architecture.yaml'] as z.infer<(typeof contentFiles)['architecture.yaml']>
  for (const node of map?.nodes ?? []) {
    for (const id of node.roleIds)
      need(roleIds.has(id), `architecture.yaml: node "${node.id}": unknown role "${id}"`)
  }
  const personas = data['personas.yaml'] as z.infer<(typeof contentFiles)['personas.yaml']>
  for (const p of personas?.personas ?? []) {
    for (const id of p.highlight)
      need(statIds.has(id), `personas.yaml: persona "${p.id}": unknown stat "${id}"`)
  }
  return problems
}

// CLI: only when run directly, not when imported by tests.
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const dir = process.argv[2] ?? fileURLToPath(new URL('../content', import.meta.url))
  const problems = validateContent(dir)
  for (const p of problems) console.error(`✖ ${p}`)
  console.log(problems.length ? `${problems.length} content problem(s)` : '✔ content valid')
  process.exit(problems.length ? 1 : 0)
}
