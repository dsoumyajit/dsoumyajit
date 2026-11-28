// Fixed id lists shared by the schemas (build time) and the app (browser).
// No zod here, so importing these never pulls the validator into the site's JS.

export const PERSONA_IDS = ['recruiter', 'hiring', 'engineer', 'explorer'] as const
export type PersonaId = (typeof PERSONA_IDS)[number]

/** Page sections in DOM order (docs/04); personas only change the quick-nav order. */
export const SECTION_IDS = [
  'summary',
  'impact',
  'flight-path',
  'experience',
  'skills',
  'projects',
  'education',
  'contact',
] as const
export type SectionId = (typeof SECTION_IDS)[number]
