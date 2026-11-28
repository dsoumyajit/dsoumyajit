import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { parse } from 'yaml'
import { contentFiles } from '../../schema/content'

// architecture.yaml: valid, linked to real roles, and every blurb sentence copied word
// for word from a bullet of one of the node's own roles (docs/03: resume facts only).
const read = (file: string): unknown =>
  parse(readFileSync(fileURLToPath(new URL(`../../content/${file}`, import.meta.url)), 'utf8'))
const raw = read('architecture.yaml')
const { roles } = contentFiles['experience.yaml'].parse(read('experience.yaml'))
const bulletsByRole = new Map(roles.map((r) => [r.id, r.bullets.map((b) => b.text)]))

describe('architecture.yaml', () => {
  const result = contentFiles['architecture.yaml'].safeParse(raw)

  it('passes its schema', () => {
    expect(result.success ? [] : result.error.issues).toEqual([])
  })

  const { nodes } = contentFiles['architecture.yaml'].parse(raw)

  it('has the 8 nodes from docs/03 (Monitoring replaces Reporting, D25)', () => {
    expect(nodes.map((n) => n.label).sort()).toEqual([
      'Ad server',
      'Build and deploy pipeline',
      'Campaign launcher',
      'MCP server',
      'Monitoring and alerts',
      'Platform integrations',
      'Schema-driven API',
      'Site generator',
    ])
  })

  it.each(nodes.map((n) => [n.id, n] as const))(
    '%s: roles exist, blurb is resume text',
    (_, node) => {
      const bullets = node.roleIds.flatMap((id) => {
        expect(bulletsByRole.has(id), `unknown role "${id}"`).toBe(true)
        return bulletsByRole.get(id) ?? []
      })
      // Sentences end with "." followed by a space; "(e.g." style abbreviations are not used.
      for (const sentence of node.blurb.split(/(?<=\.)\s+/)) {
        expect(
          bullets.some((b) => b.includes(sentence)),
          `"${sentence}" is not in any bullet of ${node.roleIds.join(', ')}`,
        ).toBe(true)
      }
    },
  )
})
