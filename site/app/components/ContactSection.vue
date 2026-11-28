<script setup lang="ts">
import type { Profile } from '../../schema/content'

// Contact (docs/04 §9): email, LinkedIn, GitHub from profile.yaml. No phone number,
// ever (D9). The resume download appears only once a phone-free PDF URL exists.
const { profile } = defineProps<{ profile: Profile }>()

/** "https://linkedin.com/in/dsoumyajit/" → "linkedin.com/in/dsoumyajit" for display. */
const display = (url: string) => url.replace(/^https:\/\/(www\.)?/, '').replace(/\/$/, '')

const links = [
  { label: 'LinkedIn', href: profile.links.linkedin },
  { label: 'GitHub', href: profile.links.github },
]
</script>

<template>
  <section id="contact" aria-labelledby="contact-title" class="py-8 md:py-16">
    <h2 id="contact-title" class="font-mono text-xs tracking-widest text-muted uppercase">
      Contact
    </h2>
    <a
      :href="`mailto:${profile.email}`"
      class="mt-4 inline-block font-display text-3xl break-all text-accent hover:underline md:text-5xl"
    >
      {{ profile.email }}
    </a>
    <ul class="mt-6 flex flex-wrap gap-x-8 gap-y-3">
      <li v-for="link in links" :key="link.label">
        <!-- rel="me": marks these profiles as the same person as this site. -->
        <a :href="link.href" rel="me noopener" class="group">
          <span class="block font-mono text-xs tracking-widest text-muted uppercase">
            {{ link.label }}
          </span>
          <span class="font-medium group-hover:underline">{{ display(link.href) }}</span>
        </a>
      </li>
      <li v-if="profile.resumeUrl">
        <a :href="profile.resumeUrl" class="group" download>
          <span class="block font-mono text-xs tracking-widest text-muted uppercase">Resume</span>
          <span class="font-medium group-hover:underline">Download PDF</span>
        </a>
      </li>
    </ul>
  </section>
</template>
