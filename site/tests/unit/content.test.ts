import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { parse } from 'yaml'
import { contentFiles } from '../../schema/content'

// The real content files: each must pass its schema and restate docs/resume.md
// word for word (AGENTS.md: facts come only from the resume).
const site = (path: string) => fileURLToPath(new URL(`../../${path}`, import.meta.url))
const load = (file: string): unknown => parse(readFileSync(site(`content/${file}`), 'utf8'))
const resume = readFileSync(site('../docs/resume.md'), 'utf8')

describe.each(['profile.yaml', 'skills.yaml', 'education.yaml'] as const)('%s', (file) => {
  it('passes its schema', () => {
    const result = contentFiles[file].safeParse(load(file))
    expect(result.success ? [] : result.error.issues).toEqual([])
  })
})

describe('content matches docs/resume.md', () => {
  it('profile', () => {
    const p = contentFiles['profile.yaml'].parse(load('profile.yaml'))
    expect(resume).toContain(`# ${p.name}\n`)
    expect(resume).toContain(`**${p.headline}**`)
    expect(resume).toContain(`${p.location} | [${p.email}](mailto:${p.email})`)
    for (const url of Object.values(p.links)) expect(resume).toContain(`](${url})`)
    expect(resume).toContain(p.summary)
  })

  it('skills: same groups, same items, same order', () => {
    const { groups } = contentFiles['skills.yaml'].parse(load('skills.yaml'))
    // Resume lines look like "- **Label:** a, b (c, d), e"; split on commas outside ( ).
    const fromResume = [...resume.matchAll(/^- \*\*(.+?):\*\* (.+)$/gm)].map((m) => ({
      label: m[1],
      items: m[2]!.split(/,\s*(?![^()]*\))/),
    }))
    expect(groups.map(({ label, items }) => ({ label, items }))).toEqual(fromResume)
  })

  it('education', () => {
    const { education } = contentFiles['education.yaml'].parse(load('education.yaml'))
    for (const e of education) {
      expect(resume).toContain(
        `**${e.degree}** | ${e.institution}, ${e.location} | ${e.start} – ${e.end}`,
      )
    }
  })
})
