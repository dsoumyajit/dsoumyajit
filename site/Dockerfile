# Dev image for the site. Debian-based (not alpine): Playwright needs glibc later.
# Node major pinned to 26 (owner decision D18); bump deliberately.
FROM node:26-slim

# Apply Debian security updates the base image doesn't include yet.
RUN apt-get update \
  && apt-get upgrade -y --no-install-recommends \
  && rm -rf /var/lib/apt/lists/*

# pnpm comes from corepack, at the exact version in package.json "packageManager".
# Node 25+ no longer bundles corepack, so install a pinned copy from npm.
ENV COREPACK_ENABLE_DOWNLOAD_PROMPT=0
RUN npm install -g corepack@0.36.0 && corepack enable

WORKDIR /app

# Install dependencies first so this layer is cached until the lockfile changes.
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

COPY . .

# Listen on all interfaces so the dev server is reachable from the host.
ENV HOST=0.0.0.0 PORT=3000
EXPOSE 3000
# Sync node_modules (a named volume in compose) with the lockfile on every
# start, so it never goes stale after a dependency change. ~1s when up to date.
CMD ["sh", "-c", "pnpm install --frozen-lockfile && pnpm dev"]
