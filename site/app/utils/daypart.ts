// Day-part theme from the visitor's local hour (docs/05-personalization.md, D16).
// Each range includes its start hour and excludes its end hour.

export const DAYPARTS = ['dawn', 'day', 'dusk', 'night'] as const
export type Daypart = (typeof DAYPARTS)[number]

// Must stay self-contained (no references to anything outside its body):
// its source text is copied into the inline <head> script below.
export function daypartForHour(hour: number): Daypart {
  if (hour >= 5 && hour < 8) return 'dawn'
  if (hour >= 8 && hour < 17) return 'day'
  if (hour >= 17 && hour < 20) return 'dusk'
  return 'night'
}

// Runs in <head> before the body is painted, so the right theme shows from the
// first frame (no flash). Without JS the attribute is absent and CSS falls back
// to the `day` theme on :root.
export const daypartScript = `document.documentElement.setAttribute('data-daypart',(${daypartForHour.toString()})(new Date().getHours()))`
