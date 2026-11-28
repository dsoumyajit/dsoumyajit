// Small surprise (docs/04 §Motion): a key sequence that replays the launch.

export const LAUNCH_SEQUENCE = [
  'ArrowUp',
  'ArrowUp',
  'ArrowDown',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'ArrowLeft',
  'ArrowRight',
  'b',
  'a',
] as const

/**
 * Feed it every key; it returns true exactly when the whole sequence was just typed.
 * Letters are case-insensitive. It compares the last N keys with the sequence, so
 * stray keys (e.g. an extra ArrowUp first) never stop a correct sequence from matching.
 */
export function createSequenceMatcher(sequence: readonly string[] = LAUNCH_SEQUENCE) {
  const want = sequence.map((k) => k.toLowerCase())
  let recent: string[] = []
  return (key: string): boolean => {
    recent = [...recent, key.toLowerCase()].slice(-want.length)
    if (recent.length === want.length && recent.every((k, i) => k === want[i])) {
      recent = []
      return true
    }
    return false
  }
}
