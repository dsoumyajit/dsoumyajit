<script setup lang="ts">
import { daypartScript } from '~/utils/daypart'

// All facts come from site/content/*.yaml via the content route (W3.1a).
const { data: content, error } = await useContent()
if (error.value || !content.value) {
  // Fails `nuxt generate` loudly instead of publishing an empty page.
  throw createError({ statusCode: 500, statusMessage: 'Content failed to load', fatal: true })
}
const { profile, experience, skills, education, architecture, personas } = content.value
// Default persona until the picker and personal links arrive (W5).
const persona = personas.personas.find((p) => p.id === 'explorer')!

useHead({
  htmlAttrs: { lang: 'en' },
  title: profile.name,
  // Day-part theme, set before first paint (W1.4).
  script: [{ innerHTML: daypartScript, tagPriority: 'critical' }],
})

const year = new Date().getFullYear()
</script>

<template>
  <div class="flex min-h-screen flex-col bg-bg text-ink">
    <NuxtRouteAnnouncer />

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
      <HeroSection :profile="profile" />
      <ImpactStrip
        :stats="experience.stats"
        :roles="experience.roles"
        :highlight="persona.highlight"
      />
      <FlightPathMap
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
