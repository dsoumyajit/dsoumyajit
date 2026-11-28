import type { PersonaId } from '../../schema/ids'
import {
  DEFAULT_PERSONA,
  readSavedPersona,
  resolvePersona,
  sanitizeFor,
  savePersona,
} from '~/utils/persona'

/** localStorage can throw just by being accessed when blocked (docs/05). */
function localStore(): Storage | null {
  try {
    return window.localStorage
  } catch {
    return null
  }
}

/**
 * The active persona, shared by every component. The static HTML always uses the
 * default (explorer); in the browser `resolve()` applies docs/05's precedence.
 */
export function usePersona() {
  const persona = useState<PersonaId>('persona', () => DEFAULT_PERSONA)
  /** `?for=` personal-link name, sanitized (docs/05). Never saved. */
  const forName = useState<string | null>('for-name', () => null)
  /** A persona was saved on an earlier visit (no tracking: just that saved choice). */
  const returning = useState('returning', () => false)

  /** Client only: ?as= link, then saved choice, then referrer hint; ?for= name. */
  function resolve() {
    const params = new URLSearchParams(window.location.search)
    forName.value = sanitizeFor(params.get('for'))
    const saved = readSavedPersona(localStore())
    returning.value = saved !== null
    persona.value = resolvePersona({
      linkAs: params.get('as'),
      saved,
      referrer: document.referrer,
    })
  }

  /** Picker: wins for this visit and is remembered for the next one. */
  function choose(id: PersonaId) {
    persona.value = id
    savePersona(localStore(), id)
  }

  return { persona, forName, returning, resolve, choose }
}
