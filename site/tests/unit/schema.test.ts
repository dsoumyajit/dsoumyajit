import { describe, expect, it } from 'vitest'
import type { z } from 'zod'
import { bulletSchema, contentFiles, educationSchema, profileSchema } from '../../schema/content'

// Valid examples use facts from docs/resume.md.
const profile = {
  name: 'Soumyajit Das',
  headline: 'Product Engineer | C#/.NET, Vue.js, Ad-Tech Platforms',
  location: 'Bangalore, Karnataka',
  email: 'hello@dsoumyajit.in',
  links: {
    linkedin: 'https://linkedin.com/in/dsoumyajit/',
    github: 'https://github.com/dsoumyajit',
    site: 'https://dsoumyajit.in/',
  },
  summary: 'Full-stack developer with 3.5+ years of experience.',
}
const role = {
  id: 'associate-product-engineer',
  title: 'Associate Product Engineer',
  org: 'DeltaX',
  location: 'Bengaluru, Karnataka',
  start: '2023-07',
  end: '2025-10',
  bullets: [
    {
      text: 'Re-architected the platform build process, cutting build times by ~80%.',
      emphasis: ['cutting build times by ~80%'],
    },
  ],
}
const experience = { roles: [role], stats: [] }
const education = {
  id: 'btech-it',
  degree: 'B.Tech in Information Technology',
  institution: 'Asansol Engineering College',
  location: 'Asansol, West Bengal',
  start: 2019,
  end: 2023,
}

/** Parses and returns the error messages, or [] if valid. */
function issues(schema: z.ZodType, data: unknown): string[] {
  const result = schema.safeParse(data)
  return result.success ? [] : result.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`)
}

describe('valid content parses', () => {
  it.each([
    ['profile.yaml', profile],
    ['experience.yaml', experience],
    ['skills.yaml', { groups: [{ id: 'languages', label: 'Languages', items: ['C#'] }] }],
    ['education.yaml', { education: [education] }],
    ['projects.yaml', { projects: [] }],
  ] as const)('%s', (file, data) => {
    expect(issues(contentFiles[file], data)).toEqual([])
  })
})

describe('invalid content is rejected', () => {
  const exp = (r: object) => ({ roles: [{ ...role, ...r }], stats: [] })

  it.each([
    [
      'http link',
      profileSchema,
      { ...profile, links: { ...profile.links, site: 'http://dsoumyajit.in' } },
      'https',
    ],
    ['bad email', profileSchema, { ...profile, email: 'not-an-email' }, 'email'],
    ['typo in a key', profileSchema, { ...profile, headine: 'x' }, 'headine'],
    ['blank text', profileSchema, { ...profile, name: '   ' }, 'name'],
    [
      'id not kebab-case',
      contentFiles['experience.yaml'],
      exp({ id: 'Product_Engineer' }),
      'kebab-case',
    ],
    ['month 13', contentFiles['experience.yaml'], exp({ start: '2023-13' }), 'YYYY-MM'],
    [
      'role ends before start',
      contentFiles['experience.yaml'],
      exp({ end: '2022-01' }),
      'end is before start',
    ],
    ['role without bullets', contentFiles['experience.yaml'], exp({ bullets: [] }), 'bullets'],
    [
      'duplicate role ids',
      contentFiles['experience.yaml'],
      { roles: [role, role], stats: [] },
      'duplicate id',
    ],
    [
      'emphasis not in text',
      bulletSchema,
      { text: 'Cut build times', emphasis: ['~90%'] },
      'substring',
    ],
    [
      'education ends before start',
      educationSchema,
      { ...education, end: 2018 },
      'end is before start',
    ],
  ] as const)('%s', (_name, schema, data, expected) => {
    const found = issues(schema, data)
    expect(found.join('\n')).toContain(expected)
  })
})
