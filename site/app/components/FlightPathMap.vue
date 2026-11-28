<script setup lang="ts">
import type { ArchitectureMap, MapNode, Role } from '../../schema/content'

// Flight-path map (docs/04 §4): SVG drawn from architecture.yaml, plus the same
// content as a list (screen readers, phones, no-JS). Involvement is shown by shape,
// not colour alone: owned = filled, contributed = outlined, context = dashed.
// Hover, focus or click a box to see its details (W4.2); persona tour (W4.3).
const { map, roles, tour } = defineProps<{
  map: ArchitectureMap
  roles: Role[]
  /** The active persona's tour: node ids in order (architecture.yaml `tours`). */
  tour: string[]
}>()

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
    from,
    to,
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

// Interaction: hover/focus previews a node; click/Enter/Space pins it; Escape clears.
const preview = ref<string | null>(null)
const pinned = ref<string | null>(null)
const activeId = computed(() => preview.value ?? pinned.value)
const active = computed(() => (activeId.value ? byId.get(activeId.value) : undefined))
/** The active node and its direct neighbours stay bright; the rest dims. */
const lit = computed(() => {
  const id = activeId.value
  if (!id) return null
  const ids = new Set([id])
  for (const e of edges) if (e.from === id || e.to === id) ids.add(e.from).add(e.to)
  return ids
})
const touches = (e: { from: string; to: string }) =>
  activeId.value !== null && (e.from === activeId.value || e.to === activeId.value)
const togglePin = (id: string) => (pinned.value = pinned.value === id ? null : id)
const clear = () => {
  pinned.value = null
  preview.value = null
  step.value = null
}

// Persona tour (W4.3): steps through the tour's node ids, pinning each one.
const step = ref<number | null>(null)
const goTo = (i: number) => {
  step.value = i
  pinned.value = tour[i] ?? null
  preview.value = null
}
// The hint only makes sense once JS runs (without JS the cards below carry everything).
const ready = ref(false)
onMounted(() => (ready.value = true))
</script>

<template>
  <section id="flight-path" aria-labelledby="flight-path-title" class="py-8 md:py-12">
    <h2 id="flight-path-title" class="font-mono text-xs tracking-widest text-muted uppercase">
      Flight path
    </h2>

    <!-- Tour controls: space kept but invisible until JS runs (no dead buttons, no shift). -->
    <div class="mt-4 flex min-h-10 flex-wrap items-center gap-3" :class="{ invisible: !ready }">
      <button
        v-if="step === null"
        type="button"
        class="rounded-md border border-accent px-4 py-2 text-sm font-medium text-accent"
        @click="goTo(0)"
      >
        Take the tour ({{ tour.length }} stops)
      </button>
      <template v-else>
        <span class="font-mono text-xs tracking-widest text-muted uppercase">
          Stop {{ step + 1 }} of {{ tour.length }}
        </span>
        <button
          type="button"
          class="rounded-md border border-muted/40 px-3 py-1.5 text-sm disabled:opacity-40"
          :disabled="step === 0"
          @click="goTo(step - 1)"
        >
          Previous
        </button>
        <button
          v-if="step < tour.length - 1"
          type="button"
          class="rounded-md bg-accent px-3 py-1.5 text-sm font-medium text-bg"
          @click="goTo(step + 1)"
        >
          Next
        </button>
        <button type="button" class="px-2 py-1.5 text-sm text-muted underline" @click="clear">
          End tour
        </button>
      </template>
    </div>

    <!-- Diagram: tablet and up. The list below carries the same content for everyone. -->
    <!-- role="group", not "img": children of an img are hidden from screen readers,
         and the boxes are focusable buttons. -->
    <svg
      :viewBox="`0 0 ${W} ${H}`"
      role="group"
      aria-labelledby="flight-path-svg-title"
      class="mt-6 hidden w-full md:block"
      @keydown.escape="clear"
    >
      <title id="flight-path-svg-title">
        Architecture map of {{ map.nodes.length }} systems; each is also described in the list
        below.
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
        class="motion-safe:transition-opacity"
        :class="touches(e) ? 'stroke-accent' : 'stroke-muted'"
        :stroke-width="touches(e) ? 3 : 2"
        :opacity="lit && !touches(e) ? 0.25 : 1"
        marker-end="url(#arrow)"
      />
      <g
        v-for="n in map.nodes"
        :key="n.id"
        :transform="`translate(${center(n).x} ${center(n).y})`"
        tabindex="0"
        role="button"
        :aria-label="`${n.label} ${n.layer}, ${INVOLVEMENT[n.involvement]}`"
        :aria-pressed="pinned === n.id"
        class="group cursor-pointer outline-none motion-safe:transition-opacity"
        :opacity="lit && !lit.has(n.id) ? 0.35 : 1"
        @mouseenter="preview = n.id"
        @mouseleave="preview = null"
        @focus="preview = n.id"
        @blur="preview = null"
        @click="togglePin(n.id)"
        @keydown.enter.prevent="togglePin(n.id)"
        @keydown.space.prevent="togglePin(n.id)"
      >
        <!-- Focus/pinned ring (SVG elements don't draw CSS outlines reliably). -->
        <rect
          :x="-BOX.w / 2 - 7"
          :y="-BOX.h / 2 - 7"
          :width="BOX.w + 14"
          :height="BOX.h + 14"
          rx="15"
          fill="none"
          stroke-width="2.5"
          class="stroke-ink opacity-0 group-focus-visible:opacity-100"
          :class="{ 'opacity-100': pinned === n.id }"
        />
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
        <!-- One <text> with two lines and a real space between them, so the visible text
             reads "MCP server ai" (not "MCP serverai") and the accessible name can start
             with exactly what is shown (WCAG 2.5.3 Label in Name). -->
        <text text-anchor="middle" :class="n.involvement === 'owned' ? 'fill-bg' : 'fill-ink'">
          {{ '' }}
          <tspan x="0" y="-4" font-size="19" class="font-medium">{{ n.label }}</tspan>
          {{ ' ' }}
          <tspan
            x="0"
            y="20"
            font-size="12"
            letter-spacing="1.5"
            class="font-mono uppercase"
            :class="n.involvement === 'owned' ? '' : 'fill-muted'"
          >
            {{ n.layer }}
          </tspan>
        </text>
      </g>
    </svg>

    <!-- Detail panel. Tablet and up: fixed height, so hovering never shifts the page.
         Phones (no diagram): shown only during a tour, so each stop is visible. -->
    <div
      class="mt-4 overflow-y-auto rounded-lg border border-muted/30 p-4 md:block md:h-40"
      :class="step === null ? 'hidden' : 'block'"
      aria-live="polite"
    >
      <template v-if="active">
        <p class="font-medium">
          {{ active.label }}
          <span class="ml-2 font-mono text-xs tracking-wide text-muted uppercase">
            {{ active.layer }} · {{ INVOLVEMENT[active.involvement] }}
          </span>
        </p>
        <p class="mt-1 text-sm leading-relaxed">{{ active.blurb }}</p>
        <a
          :href="`#arch-${active.id}`"
          class="mt-1 inline-block text-sm text-accent hover:underline"
        >
          Details and roles ↓
        </a>
      </template>
      <p v-else-if="ready" class="text-sm text-muted">
        Hover, click or Tab to a system to see what I did there. Esc clears.
      </p>
    </div>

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
