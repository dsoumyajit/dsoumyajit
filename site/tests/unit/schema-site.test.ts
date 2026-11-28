import { describe, expect, it } from 'vitest'
import type { z } from 'zod'
import { PERSONA_IDS, architectureMapSchema, contentFiles } from '../../schema/content'

// Map nodes use the generic names from docs/03; blurbs restate docs/resume.md.
const mcp = {
  id: 'mcp-server',
  label: 'MCP server',
  layer: 'ai',
  involvement: 'owned',
  x: 80,
  y: 20,
  blurb: 'Developed an MCP server for campaign launcher integrations.',
  roleIds: ['product-engineer'],
}
const launcher = {
  ...mcp,
  id: 'campaign-launcher',
  label: 'Campaign launcher',
  layer: 'client',
  involvement: 'contributed',
  x: 20,
}
const tours = Object.fromEntries(PERSONA_IDS.map((p) => [p, ['campaign-launcher', 'mcp-server']]))
const map = {
  nodes: [launcher, mcp],
  edges: [{ from: 'campaign-launcher', to: 'mcp-server' }],
  tours,
}

const persona = (id: string) => ({
  id,
  label: id,
  greeting: 'Hello',
  sectionOrder: ['summary', 'experience'],
  highlight: [],
})
const personas = { personas: PERSONA_IDS.map(persona) }
const palette = (id: string) => ({
  id,
  bg: '#faf7f2',
  surface: '#ffffff',
  ink: '#111111',
  muted: '#5b6470',
  accent: '#0f766e',
  glow: '#99f6e4',
})
const themes = { themes: ['dawn', 'day', 'dusk', 'night'].map(palette) }

function issues(schema: z.ZodType, data: unknown): string {
  const result = schema.safeParse(data)
  return result.success
    ? ''
    : result.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('\n')
}

describe('valid content parses', () => {
  it.each([
    ['architecture.yaml', map],
    ['personas.yaml', personas],
    ['themes.yaml', themes],
    ['changelog.yaml', { entries: [{ date: '2026-11-28', text: 'Design system done' }] }],
  ] as const)('%s', (file, data) => {
    expect(issues(contentFiles[file], data)).toBe('')
  })
})

describe('invalid content is rejected', () => {
  const A = architectureMapSchema
  const withNode = (n: object) => ({ ...map, nodes: [launcher, { ...mcp, ...n }] })
  const { engineer: _dropped, ...threeTours } = tours

  it.each([
    [
      'edge to an unknown node',
      A,
      { ...map, edges: [{ from: 'mcp-server', to: 'nope' }] },
      'unknown node id "nope"',
    ],
    [
      'tour stop that is not a node',
      A,
      { ...map, tours: { ...tours, recruiter: ['nope'] } },
      'tours.recruiter.0: unknown node id',
    ],
    ['a persona without a tour', A, { ...map, tours: threeTours }, 'tours.engineer'],
    ['position off the map', A, withNode({ x: 120 }), 'nodes.1.x'],
    ['involvement outside the list', A, withNode({ involvement: 'guided' }), 'nodes.1.involvement'],
    ['empty blurb', A, withNode({ blurb: ' ' }), 'nodes.1.blurb'],
    ['node without roles', A, withNode({ roleIds: [] }), 'nodes.1.roleIds'],
    ['duplicate node ids', A, withNode({ id: 'campaign-launcher' }), 'duplicate id'],
    [
      'unknown persona',
      contentFiles['personas.yaml'],
      { personas: [...personas.personas.slice(0, 3), persona('manager')] },
      'personas.3.id',
    ],
    [
      'missing persona',
      contentFiles['personas.yaml'],
      { personas: personas.personas.slice(0, 3) },
      'personas',
    ],
    [
      'short hex colour',
      contentFiles['themes.yaml'],
      { themes: [...themes.themes.slice(0, 3), { ...palette('night'), bg: '#000' }] },
      'must be #rrggbb',
    ],
    [
      'impossible date',
      contentFiles['changelog.yaml'],
      { entries: [{ date: '2026-13-01', text: 'x' }] },
      'entries.0.date',
    ],
  ] as const)('%s', (_name, schema, data, expected) => {
    expect(issues(schema, data)).toContain(expected)
  })
})
