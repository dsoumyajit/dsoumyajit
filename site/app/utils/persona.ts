// Personalization rules (docs/05). Pure functions, so they're unit-tested; the UI
// (W5.2+) only wires them up. Personas greet, reorder the quick-nav and highlight;
// they never add, hide or change facts.
import { PERSONA_IDS, type PersonaId } from '../../schema/ids.ts'

export const DEFAULT_PERSONA: PersonaId = 'explorer'
/** localStorage key (docs/05). Holds only the chosen persona. */
export const STATE_KEY = 'sd:state:v1'
const MAX_FOR_LENGTH = 30

export function isPersonaId(value: unknown): value is PersonaId {
  return typeof value === 'string' && (PERSONA_IDS as readonly string[]).includes(value)
}

/**
 * `?for=` value → safe display text, or null. Keeps letters and digits (any
 * language), spaces, "&", "-" and "."; drops everything else (so no markup can
 * survive), collapses spaces, max 30 characters. It is still rendered as text only.
 */
export function sanitizeFor(raw: string | null | undefined): string | null {
  if (!raw) return null
  const cleaned = raw
    .normalize('NFC')
    .replace(/[^\p{L}\p{M}\p{N} &.-]/gu, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, MAX_FOR_LENGTH)
    .trim()
  return /[\p{L}\p{N}]/u.test(cleaned) ? cleaned : null
}

/** Referrer hint (docs/05): LinkedIn → recruiter, GitHub → engineer, else none. */
export function personaFromReferrer(referrer: string | null | undefined): PersonaId | null {
  if (!referrer) return null
  let host: string
  try {
    host = new URL(referrer).hostname.toLowerCase()
  } catch {
    return null
  }
  const is = (domain: string) => host === domain || host.endsWith(`.${domain}`)
  if (is('linkedin.com')) return 'recruiter'
  if (is('github.com')) return 'engineer'
  return null
}

export interface PersonaInputs {
  /** Picked in the picker during this visit. */
  chosen?: string | null
  /** `?as=` link parameter. */
  linkAs?: string | null
  /** Saved from a previous visit. */
  saved?: string | null
  /** document.referrer */
  referrer?: string | null
}

/** Precedence (docs/05): picker > ?as= > saved > referrer hint > explorer. */
export function resolvePersona({ chosen, linkAs, saved, referrer }: PersonaInputs): PersonaId {
  for (const candidate of [chosen, linkAs, saved]) if (isPersonaId(candidate)) return candidate
  return personaFromReferrer(referrer) ?? DEFAULT_PERSONA
}

/**
 * Greeting line (docs/05): a personal link names the team; otherwise a returning
 * visitor (one who chose a persona before) gets "Welcome back!"; otherwise the
 * persona's greeting. Text only: callers render it with {{ }}, never v-html.
 */
export function greetingFor(opts: {
  forName: string | null
  returning: boolean
  personaGreeting: string
}): string {
  if (opts.forName) return `Hello, ${opts.forName} team.`
  if (opts.returning) return 'Welcome back!'
  return opts.personaGreeting
}

/** Saved persona, or null. Storage can be blocked or hold junk: never throws. */
export function readSavedPersona(storage: Pick<Storage, 'getItem'> | null | undefined) {
  try {
    const parsed: unknown = JSON.parse(storage?.getItem(STATE_KEY) ?? 'null')
    const persona = (parsed as { persona?: unknown } | null)?.persona
    return isPersonaId(persona) ? persona : null
  } catch {
    return null
  }
}

/** Saves only the persona. Silently does nothing if storage is blocked. */
export function savePersona(storage: Pick<Storage, 'setItem'> | null | undefined, id: PersonaId) {
  try {
    storage?.setItem(STATE_KEY, JSON.stringify({ persona: id }))
  } catch {
    // blocked storage: the site works without it (docs/05)
  }
}
