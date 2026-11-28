<script setup lang="ts">
import { SECTION_IDS } from '../schema/ids'
import { daypartScript } from '~/utils/daypart'
import { introScript } from '~/utils/intro'
// Font files for preloading (hashed URLs from the build), so text doesn't re-wrap when
// fonts arrive after first paint (layout shift, W7.2).
import sansFont from '@fontsource-variable/instrument-sans/files/instrument-sans-latin-wght-normal.woff2?url'
import serifFont from '@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff2?url'
import { greetingFor } from '~/utils/persona'

// All facts come from site/content/*.yaml via the content route (W3.1a).
const { data: content, error } = await useContent()
if (error.value || !content.value) {
  // Fails `nuxt generate` loudly instead of publishing an empty page.
  throw createError({ statusCode: 500, statusMessage: 'Content failed to load', fatal: true })
}
const { profile, experience, skills, education, projects, architecture, personas } = content.value

// Active persona (docs/05): explorer in the static HTML, resolved in the browser.
const { persona: personaId, forName, returning, resolve, choose } = usePersona()
onMounted(resolve)
const persona = computed(() => personas.personas.find((p) => p.id === personaId.value)!)
const greeting = computed(() =>
  greetingFor({
    forName: forName.value,
    returning: returning.value,
    personaGreeting: persona.value.greeting,
  }),
)
// Sections actually on the page (projects is hidden while empty, docs/01).
const sections = SECTION_IDS.filter((id) => id !== 'projects' || projects.projects.length > 0)

// Sections below the fold fade in as they scroll into view (W6.3a).
useReveal()

useHead({
  htmlAttrs: { lang: 'en' },
  title: profile.name,
  // First sentence of the summary: facts only (W7.2; full SEO meta comes in W8.1/S2).
  meta: [{ name: 'description', content: profile.summary.split(/(?<=\.)\s/)[0] }],
  link: [sansFont, serifFont].map((href) => ({
    rel: 'preload',
    as: 'font',
    type: 'font/woff2',
    href,
    crossorigin: '',
  })),
  // Before first paint: day-part theme (W1.4) and whether the intro plays (W6.1a).
  script: [
    { innerHTML: daypartScript, tagPriority: 'critical' },
    { innerHTML: introScript, tagPriority: 'critical' },
  ],
})

const year = new Date().getFullYear()
</script>

<template>
  <div class="flex min-h-screen flex-col bg-bg text-ink">
    <NuxtRouteAnnouncer />
    <IntroOverlay />

    <!-- First focusable element: keyboard users can jump past the header. -->
    <a
      href="#main"
      class="sr-only rounded-md bg-accent font-medium text-bg focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2"
    >
      Skip to content
    </a>

    <header class="border-b border-muted/30">
      <div class="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
        <a href="/" class="font-display text-2xl">{{ profile.name }}</a>
        <ThemeSwitch />
      </div>
    </header>

    <!-- tabindex=-1 lets the skip link move focus here, not just scroll. -->
    <main id="main" tabindex="-1" class="mx-auto w-full max-w-5xl flex-1 px-6 py-12">
      <HeroSection :profile="profile" :greeting="greeting" />
      <PersonaBar
        :personas="personas.personas"
        :active="persona"
        :sections="sections"
        @choose="choose"
      />
      <!-- :key re-renders these when the persona changes (new highlights / new tour). -->
      <ImpactStrip
        :key="`impact-${persona.id}`"
        :stats="experience.stats"
        :roles="experience.roles"
        :highlight="persona.highlight"
      />
      <FlightPathMap
        :key="`map-${persona.id}`"
        :map="architecture"
        :roles="experience.roles"
        :tour="architecture.tours[persona.id]"
      />
      <ExperienceTimeline :roles="experience.roles" />
      <SkillsSection :groups="skills.groups" />
      <EducationSection :education="education.education" />
      <ContactSection :profile="profile" />
    </main>

    <footer class="border-t border-muted/30">
      <p class="mx-auto max-w-5xl px-6 py-6 font-mono text-xs text-muted">
        © {{ year }} {{ profile.name }}
      </p>
    </footer>
  </div>
</template>
