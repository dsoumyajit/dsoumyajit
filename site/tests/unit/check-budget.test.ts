import { describe, expect, it } from 'vitest'
import { initialScripts, missingPhrases, visibleText } from '../../scripts/check-budget.ts'

const html = `<!doctype html><html><head>
<link rel="modulepreload" as="script" crossorigin href="/_nuxt/a.js">
<link rel="prefetch" as="script" crossorigin href="/_nuxt/gsap.js">
<script type="module" src="/_nuxt/entry.js" crossorigin></script>
<script>window.__NUXT__={"bio":"Hidden in a script"}</script>
<style>.x{content:"Hidden in CSS"}</style>
</head><body><h1>Soumyajit Das</h1><p>Mentor &amp; guide <strong>end-to-end</strong> feature delivery</p></body></html>`

describe('initialScripts', () => {
  it('counts entry scripts and modulepreloads, not prefetched on-demand chunks', () => {
    expect(initialScripts(html)).toEqual(['/_nuxt/entry.js', '/_nuxt/a.js'])
  })
})

describe('no-JS content', () => {
  it('reads only visible text (not scripts or styles), with entities decoded', () => {
    const text = visibleText(html)
    expect(text).toContain('Mentor & guide end-to-end feature delivery')
    expect(text).not.toContain('Hidden in a script')
    expect(text).not.toContain('Hidden in CSS')
  })

  it('reports phrases that only exist in the JS payload, not in the HTML', () => {
    expect(missingPhrases(html, ['Soumyajit Das', 'Hidden in a script'])).toEqual([
      'Hidden in a script',
    ])
  })
})
