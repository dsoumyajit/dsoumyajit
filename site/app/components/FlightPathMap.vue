<script setup lang="ts">
import type { ArchitectureMap, MapNode, Role } from '../../schema/content'

// Flight-path map (docs/04 §4): SVG drawn from architecture.yaml, plus the same
// content as a list (screen readers, phones, no-JS). Involvement is shown by shape,
// not colour alone: owned = filled, contributed = outlined, context = dashed.
// Hover/keyboard details come in W4.2, persona tours in W4.3.
const { map, roles } = defineProps<{ map: ArchitectureMap; roles: Role[] }>()

// SVG units: positions are 0–100 in the YAML, scaled onto a 1000×620 canvas.
const W = 1000
const H = 620
const BOX = { w: 250, h: 64 }
const center = (n: MapNode) => ({ x: (n.x / 100) * W, y: (n.y / 100) * H })

const byId = new Map(map.nodes.map((n) => [n.id, n]))
const roleTitle = new Map(roles.map((r) => [r.id, r.title]))

/** Edge from box edge to box edge (not centre to centre), so arrowheads stay visible. */
const edges = map.edges.map(({ from, to }) => {
  const a = center(byId.get(from)!)
  const b = center(byId.get(to)!)
  const dx = b.x - a.x
  const dy = b.y - a.y
  const t = Math.min(BOX.w / 2 / Math.abs(dx || 1e-9), BOX.h / 2 / Math.abs(dy || 1e-9))
  const gap = 6 // small space between line end and box
  const len = Math.hypot(dx, dy)
  const ux = dx / len
  const uy = dy / len
  return {
    key: `${from}-${to}`,
    x1: a.x + dx * t + ux * gap,
    y1: a.y + dy * t + uy * gap,
    x2: b.x - dx * t - ux * gap,
    y2: b.y - dy * t - uy * gap,
  }
})

const INVOLVEMENT: Record<MapNode['involvement'], string> = {
  owned: 'Owned',
  contributed: 'Contributed',
  context: 'Context',
}
</script>

<template>
  <section id="flight-path" aria-labelledby="flight-path-title" class="py-8 md:py-12">
    <h2 id="flight-path-title" class="font-mono text-xs tracking-widest text-muted uppercase">
      Flight path
    </h2>

    <!-- Diagram: tablet and up. The list below carries the same content for everyone. -->
    <svg
      :viewBox="`0 0 ${W} ${H}`"
      role="img"
      aria-labelledby="flight-path-svg-title"
      class="mt-6 hidden w-full md:block"
    >
      <title id="flight-path-svg-title">
        Architecture map of {{ map.nodes.length }} systems; each is described in the list below.
      </title>
      <defs>
        <marker
          id="arrow"
          viewBox="0 0 10 10"
          refX="9"
          refY="5"
          markerWidth="7"
          markerHeight="7"
          orient="auto-start-reverse"
        >
          <path d="M0,0 L10,5 L0,10 z" class="fill-muted" />
        </marker>
      </defs>
      <line
        v-for="e in edges"
        :key="e.key"
        :x1="e.x1"
        :y1="e.y1"
        :x2="e.x2"
        :y2="e.y2"
        class="stroke-muted"
        stroke-width="2"
        marker-end="url(#arrow)"
      />
      <g v-for="n in map.nodes" :key="n.id" :transform="`translate(${center(n).x} ${center(n).y})`">
        <rect
          :x="-BOX.w / 2"
          :y="-BOX.h / 2"
          :width="BOX.w"
          :height="BOX.h"
          rx="10"
          stroke-width="2"
          :stroke-dasharray="n.involvement === 'context' ? '6 5' : undefined"
          :class="
            n.involvement === 'owned'
              ? 'fill-accent stroke-accent'
              : n.involvement === 'contributed'
                ? 'fill-surface stroke-accent'
                : 'fill-surface stroke-muted'
          "
        />
        <text
          text-anchor="middle"
          y="-4"
          font-size="19"
          class="font-medium"
          :class="n.involvement === 'owned' ? 'fill-bg' : 'fill-ink'"
        >
          {{ n.label }}
        </text>
        <text
          text-anchor="middle"
          y="20"
          font-size="12"
          letter-spacing="1.5"
          class="font-mono uppercase"
          :class="n.involvement === 'owned' ? 'fill-bg' : 'fill-muted'"
        >
          {{ n.layer }}
        </text>
      </g>
    </svg>

    <!-- Legend: shape + words, never colour alone. -->
    <ul
      class="mt-4 flex flex-wrap gap-x-6 gap-y-2 font-mono text-xs text-muted"
      aria-label="Legend"
    >
      <li class="flex items-center gap-2">
        <span class="inline-block h-3 w-5 rounded-sm border-2 border-accent bg-accent" />Owned
      </li>
      <li class="flex items-center gap-2">
        <span
          class="inline-block h-3 w-5 rounded-sm border-2 border-accent bg-surface"
        />Contributed
      </li>
      <li class="flex items-center gap-2">
        <span class="inline-block h-3 w-5 rounded-sm border-2 border-dashed border-muted" />Context
      </li>
    </ul>

    <!-- The same map as text: anchors #arch-<nodeId> (docs/03). -->
    <ul class="mt-8 grid gap-4 md:grid-cols-2">
      <li
        v-for="n in map.nodes"
        :id="`arch-${n.id}`"
        :key="n.id"
        class="scroll-mt-6 rounded-lg bg-surface p-4"
      >
        <h3 class="font-medium">{{ n.label }}</h3>
        <p class="mt-1 font-mono text-xs tracking-wide text-muted uppercase">
          {{ n.layer }} · {{ INVOLVEMENT[n.involvement] }}
        </p>
        <p class="mt-2 text-sm leading-relaxed">{{ n.blurb }}</p>
        <p class="mt-2 text-sm">
          <a
            v-for="(id, i) in n.roleIds"
            :key="id"
            :href="`#exp-${id}`"
            class="text-accent hover:underline"
            >{{ roleTitle.get(id) }}<span v-if="i < n.roleIds.length - 1">, </span></a
          >
        </p>
      </li>
    </ul>
  </section>
</template>
