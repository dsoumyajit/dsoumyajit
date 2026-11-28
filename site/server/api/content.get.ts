// All site content, read from site/content/*.yaml and checked against the schemas.
// Pages call it through useContent(). During `nuxt generate` it runs once and the
// result is baked into the static HTML: visitors never download YAML, a parser or zod.
import { parse } from 'yaml'
import type { z } from 'zod'
import { contentFiles } from '../../schema/content'

type Files = typeof contentFiles
type FileName = keyof Files

// content/ is bundled into the server build (nuxt.config `nitro.serverAssets`).
async function load<N extends FileName>(name: N, fallback?: z.infer<Files[N]>) {
  const raw = await useStorage('assets:content').getItemRaw(name)
  if (raw == null) {
    if (fallback) return fallback // optional file (validator: projects, changelog)
    throw createError({ statusCode: 500, statusMessage: `content/${name} is missing` })
  }
  // Same schemas as `pnpm validate`, which already gates the build with readable errors.
  return contentFiles[name].parse(parse(raw.toString())) as z.infer<Files[N]>
}

export default defineEventHandler(async () => ({
  profile: await load('profile.yaml'),
  experience: await load('experience.yaml'),
  skills: await load('skills.yaml'),
  education: await load('education.yaml'),
  projects: await load('projects.yaml', { projects: [] }),
  architecture: await load('architecture.yaml'),
  personas: await load('personas.yaml'),
  changelog: await load('changelog.yaml', { entries: [] }),
}))
