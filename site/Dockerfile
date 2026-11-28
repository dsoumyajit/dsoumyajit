# Dev image for the site. Debian-based (not alpine): Playwright needs glibc later.
# Node major pinned to 26 (owner decision D18); bump deliberately.
FROM node:26-slim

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
CMD ["pnpm", "dev"]
