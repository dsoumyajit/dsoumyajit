// Personal links (docs/05): prints e.g. https://dsoumyajit.in/?for=Acme&as=hiring
// Usage: pnpm make-link "Acme" [recruiter|hiring|engineer|explorer]
// There is no company list anywhere in the repo; the owner keeps his own (D3).
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { parse } from 'yaml'
import { PERSONA_IDS } from '../schema/ids.ts'
import { isPersonaId, sanitizeFor } from '../app/utils/persona.ts'

/**
 * Builds the link, or throws if the site would not show the name exactly as typed
 * (the same sanitizer runs in the browser) or the persona id is unknown.
 */
export function makeLink(site: string, name: string, persona?: string): string {
  const wanted = name.trim().replace(/\s+/g, ' ')
  const shown = sanitizeFor(wanted)
  if (shown !== wanted) {
    throw new Error(
      shown
        ? `The site would show "${shown}", not "${wanted}". Use letters, digits, spaces, & - . and at most 30 characters.`
        : `"${wanted}" has nothing the site can show. Use letters, digits, spaces, & - .`,
    )
  }
  if (persona !== undefined && !isPersonaId(persona)) {
    throw new Error(`Unknown persona "${persona}". Use one of: ${PERSONA_IDS.join(', ')}.`)
  }
  const query = `?for=${encodeURIComponent(wanted)}${persona ? `&as=${persona}` : ''}`
  return new URL(query, site).toString()
}

// CLI: only when run directly, not when imported by tests.
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const [name, persona] = process.argv.slice(2)
  if (!name) {
    console.error(`Usage: pnpm make-link "Company" [${PERSONA_IDS.join('|')}]`)
    process.exit(1)
  }
  const profile = parse(
    readFileSync(fileURLToPath(new URL('../content/profile.yaml', import.meta.url)), 'utf8'),
  ) as { links: { site: string } }
  try {
    console.log(makeLink(profile.links.site, name, persona))
  } catch (error) {
    console.error(`✖ ${(error as Error).message}`)
    process.exit(1)
  }
}
