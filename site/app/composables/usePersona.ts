import type { PersonaId } from '../../schema/ids'
import { DEFAULT_PERSONA, readSavedPersona, resolvePersona, savePersona } from '~/utils/persona'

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

  /** Client only: ?as= link, then saved choice, then referrer hint. */
  function resolve() {
    persona.value = resolvePersona({
      linkAs: new URLSearchParams(window.location.search).get('as'),
      saved: readSavedPersona(localStore()),
      referrer: document.referrer,
    })
  }

  /** Picker: wins for this visit and is remembered for the next one. */
  function choose(id: PersonaId) {
    persona.value = id
    savePersona(localStore(), id)
  }

  return { persona, resolve, choose }
}
