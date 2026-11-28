import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { parse } from 'yaml'
import { contentFiles, type Role } from '../../schema/content'

// experience.yaml must restate docs/resume.md exactly, and every impact stat must be
// backed by a bullet of the role it cites.
const site = (path: string) => fileURLToPath(new URL(`../../${path}`, import.meta.url))
const raw: unknown = parse(readFileSync(site('content/experience.yaml'), 'utf8'))
const resume = readFileSync(site('../docs/resume.md'), 'utf8')

const MONTHS = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')
const monthYear = (ym: string) =>
  ym === 'present' ? 'Present' : `${MONTHS[Number(ym.slice(5)) - 1]} ${ym.slice(0, 4)}`

/** The role written back in resume.md's markdown: heading, dates, **bold** bullets. */
function asResumeMarkdown(role: Role): string {
  const bullets = role.bullets.map(({ text, emphasis = [] }) => {
    const bolded = emphasis.reduce((t, e) => t.replace(e, `**${e}**`), text)
    return `- ${bolded}`
  })
  return [
    `### ${role.title} | ${role.org}, ${role.location}`,
    `*${monthYear(role.start)} – ${monthYear(role.end)}*`,
    '',
    ...bullets,
  ].join('\n')
}

describe('experience.yaml', () => {
  const result = contentFiles['experience.yaml'].safeParse(raw)

  it('passes its schema', () => {
    expect(result.success ? [] : result.error.issues).toEqual([])
  })

  const { roles, stats } = contentFiles['experience.yaml'].parse(raw)

  it('has the same roles as the resume, in the same order', () => {
    const resumeTitles = [...resume.matchAll(/^### (.+?) \|/gm)].map((m) => m[1])
    expect(roles.map((r) => r.title)).toEqual(resumeTitles)
  })

  it.each(roles.map((r) => [r.id, r] as const))(
    '%s matches the resume word for word',
    (_, role) => {
      expect(resume).toContain(`${asResumeMarkdown(role)}\n\n`)
    },
  )

  describe('impact stats', () => {
    const roleById = new Map(roles.map((r) => [r.id, r]))

    it.each(stats.map((s) => [s.id, s] as const))('%s is backed by its source role', (_, stat) => {
      const role = roleById.get(stat.source)
      expect(role, `unknown source role "${stat.source}"`).toBeDefined()
      expect(role!.stats ?? []).toContain(stat.id)
      const bulletText = role!.bullets.map((b) => b.text).join('\n')
      for (const part of stat.value.split(' → ')) expect(bulletText).toContain(part)
    })

    it('every stat a role lists exists', () => {
      const known = new Set(stats.map((s) => s.id))
      for (const role of roles) for (const id of role.stats ?? []) expect(known).toContain(id)
    })
  })
})
