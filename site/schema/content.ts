// Content schemas (docs/03-content-model.md). Every fact the site shows lives in
// site/content/*.yaml and must pass these checks at build time. Checks that span
// several files (role ids used by the map, phone-number scan) come in W2.5.
import { z } from 'zod'

// Shared building blocks
const text = z.string().trim().min(1)
/** Stable kebab-case id, e.g. `product-engineer`; cited by the assistant and MCP. */
const id = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'must be kebab-case')
const httpsUrl = z.url({ protocol: /^https$/, message: 'must be an https:// URL' })
const yearMonth = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'must be YYYY-MM')
const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'must be #rrggbb')
const percent = z.number().min(0).max(100)

/** Fails when two items share an id. */
function uniqueIds<T extends { id: string }>(items: T[], ctx: z.RefinementCtx) {
  const seen = new Set<string>()
  items.forEach((item, i) => {
    if (seen.has(item.id))
      ctx.addIssue({ code: 'custom', path: [i, 'id'], message: `duplicate id "${item.id}"` })
    seen.add(item.id)
  })
}
const listOf = <T extends z.ZodType<{ id: string }>>(item: T) =>
  z.array(item).superRefine(uniqueIds)

export const PERSONA_IDS = ['recruiter', 'hiring', 'engineer', 'explorer'] as const
export const THEME_IDS = ['dawn', 'day', 'dusk', 'night'] as const
export const personaId = z.enum(PERSONA_IDS)

// Types (strict: an unknown key, e.g. a typo, is an error)
export const profileSchema = z.strictObject({
  name: text,
  headline: text,
  location: text,
  email: z.email(),
  links: z.strictObject({ linkedin: httpsUrl, github: httpsUrl, site: httpsUrl }),
  summary: text,
  resumeUrl: httpsUrl.optional(),
  imageUrl: httpsUrl.optional(), // future photo slot (docs/04)
})

export const bulletSchema = z
  .strictObject({ text, emphasis: z.array(text).optional() })
  .refine((b) => (b.emphasis ?? []).every((e) => b.text.includes(e)), {
    message: 'every emphasis must be a substring of text',
    path: ['emphasis'],
  })

export const roleSchema = z
  .strictObject({
    id,
    title: text,
    org: text,
    location: text,
    start: yearMonth,
    end: z.union([yearMonth, z.literal('present')]),
    bullets: z.array(bulletSchema).min(1),
    stats: z.array(id).optional(), // impact stat ids
  })
  .refine((r) => r.end === 'present' || r.start <= r.end, {
    message: 'end is before start',
    path: ['end'],
  })

export const impactStatSchema = z.strictObject({ id, value: text, label: text, source: id })

export const educationSchema = z
  .strictObject({
    id,
    degree: text,
    institution: text,
    location: text,
    start: z.int(),
    end: z.int(),
  })
  .refine((e) => e.start <= e.end, { message: 'end is before start', path: ['end'] })

export const skillGroupSchema = z.strictObject({ id, label: text, items: z.array(text).min(1) })

export const projectSchema = z.strictObject({
  id,
  title: text,
  summary: text,
  role: text,
  stack: z.array(text),
  links: z.array(z.strictObject({ label: text, url: httpsUrl })).optional(),
  body: text.optional(),
})

export const mapNodeSchema = z.strictObject({
  id,
  label: text,
  layer: z.enum(['client', 'api', 'integration', 'delivery', 'data', 'ai']),
  involvement: z.enum(['owned', 'contributed', 'context']),
  x: percent,
  y: percent,
  blurb: text,
  roleIds: z.array(id).min(1),
})

export const architectureMapSchema = z
  .strictObject({
    nodes: listOf(mapNodeSchema).min(1),
    edges: z.array(z.strictObject({ from: id, to: id })),
    tours: z.record(personaId, z.array(id)),
  })
  .superRefine((map, ctx) => {
    const known = new Set(map.nodes.map((n) => n.id))
    const check = (nodeId: string, path: (string | number)[]) => {
      if (!known.has(nodeId))
        ctx.addIssue({ code: 'custom', path, message: `unknown node id "${nodeId}"` })
    }
    map.edges.forEach((e, i) => {
      check(e.from, ['edges', i, 'from'])
      check(e.to, ['edges', i, 'to'])
    })
    for (const [persona, ids] of Object.entries(map.tours)) {
      ids.forEach((nodeId, i) => check(nodeId, ['tours', persona, i]))
    }
  })

export const personaSchema = z.strictObject({
  id: personaId,
  label: text,
  greeting: text,
  sectionOrder: z.array(id).min(1), // "Start here" quick-nav order only (D14)
  highlight: z.array(id),
})

export const themePaletteSchema = z.strictObject({
  id: z.enum(THEME_IDS),
  bg: hex,
  surface: hex,
  ink: hex,
  muted: hex,
  accent: hex,
  glow: hex,
})

export const changelogEntrySchema = z.strictObject({ date: z.iso.date(), text })

// One schema per file in site/content/
export const contentFiles = {
  'profile.yaml': profileSchema,
  'experience.yaml': z.strictObject({
    roles: listOf(roleSchema).min(1),
    stats: listOf(impactStatSchema),
  }),
  'skills.yaml': z.strictObject({ groups: listOf(skillGroupSchema).min(1) }),
  'education.yaml': z.strictObject({ education: listOf(educationSchema).min(1) }),
  'projects.yaml': z.strictObject({ projects: listOf(projectSchema) }), // may be empty (docs/01)
  'architecture.yaml': architectureMapSchema,
  'personas.yaml': z.strictObject({ personas: listOf(personaSchema).length(PERSONA_IDS.length) }),
  'themes.yaml': z.strictObject({ themes: listOf(themePaletteSchema).length(THEME_IDS.length) }),
  'changelog.yaml': z.strictObject({ entries: z.array(changelogEntrySchema) }),
} as const

export type Profile = z.infer<typeof profileSchema>
export type Bullet = z.infer<typeof bulletSchema>
export type Role = z.infer<typeof roleSchema>
export type ImpactStat = z.infer<typeof impactStatSchema>
export type Education = z.infer<typeof educationSchema>
export type SkillGroup = z.infer<typeof skillGroupSchema>
export type Project = z.infer<typeof projectSchema>
export type MapNode = z.infer<typeof mapNodeSchema>
export type ArchitectureMap = z.infer<typeof architectureMapSchema>
export type Persona = z.infer<typeof personaSchema>
export type PersonaId = z.infer<typeof personaId>
export type ThemePalette = z.infer<typeof themePaletteSchema>
export type ChangelogEntry = z.infer<typeof changelogEntrySchema>
