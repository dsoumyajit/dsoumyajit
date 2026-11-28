// Day-part theme (docs/05-personalization.md, D16): from the visitor's local hour,
// unless they picked a theme with the switch (kept for this browser tab only).
// Each hour range includes its start hour and excludes its end hour.

export const DAYPARTS = ['dawn', 'day', 'dusk', 'night'] as const
export type Daypart = (typeof DAYPARTS)[number]

/** sessionStorage key for a manual choice; absent means "auto". */
export const THEME_STORAGE_KEY = 'sd:theme'

// Must stay self-contained (no references to anything outside its body):
// its source text is copied into the inline <head> script below.
// `saved` comes from storage, so anything that isn't a known theme is ignored.
export function resolveDaypart(hour: number, saved: string | null): Daypart {
  if (saved === 'dawn' || saved === 'day' || saved === 'dusk' || saved === 'night') return saved
  if (hour >= 5 && hour < 8) return 'dawn'
  if (hour >= 8 && hour < 17) return 'day'
  if (hour >= 17 && hour < 20) return 'dusk'
  return 'night'
}

// Runs in <head> before the body is painted, so the right theme shows from the
// first frame (no flash), including after a reload with a manual choice.
// Storage can be blocked (privacy settings): then it falls back to the hour.
// Without JS the attribute is absent and CSS falls back to `day` on :root.
export const daypartScript =
  `(function(){var s=null;try{s=sessionStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)})}catch(e){}` +
  `document.documentElement.setAttribute('data-daypart',(${resolveDaypart.toString()})(new Date().getHours(),s))})()`
