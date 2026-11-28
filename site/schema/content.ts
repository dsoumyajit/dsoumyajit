// Content schemas (docs/03-content-model.md). Every fact the site shows lives in
// site/content/*.yaml and must pass these checks at build time. Checks that span
// several files (role ids used by the map, phone-number scan) come in W2.5.
// Map, personas, themes and changelog schemas: W2.1b.
import { z } from 'zod'

// Shared building blocks
const text = z.string().trim().min(1)
/** Stable kebab-case id, e.g. `product-engineer`; cited by the assistant and MCP. */
const id = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'must be kebab-case')
const httpsUrl = z.url({ protocol: /^https$/, message: 'must be an https:// URL' })
const yearMonth = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'must be YYYY-MM')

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

// One schema per file in site/content/ (more files added in W2.1b)
export const contentFiles = {
  'profile.yaml': profileSchema,
  'experience.yaml': z.strictObject({
    roles: listOf(roleSchema).min(1),
    stats: listOf(impactStatSchema),
  }),
  'skills.yaml': z.strictObject({ groups: listOf(skillGroupSchema).min(1) }),
  'education.yaml': z.strictObject({ education: listOf(educationSchema).min(1) }),
  'projects.yaml': z.strictObject({ projects: listOf(projectSchema) }), // may be empty (docs/01)
} as const

export type Profile = z.infer<typeof profileSchema>
export type Bullet = z.infer<typeof bulletSchema>
export type Role = z.infer<typeof roleSchema>
export type ImpactStat = z.infer<typeof impactStatSchema>
export type Education = z.infer<typeof educationSchema>
export type SkillGroup = z.infer<typeof skillGroupSchema>
export type Project = z.infer<typeof projectSchema>
