# syntax=docker/dockerfile:1
# Production image for Hadu Engineering (Next.js + Payload CMS), used by AletCloud App hosting.

FROM node:22.14.0-bookworm-slim AS base
ENV NEXT_TELEMETRY_DISABLED=1
WORKDIR /app

FROM base AS deps
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# Payload's config is loaded while Next collects routes. These placeholders let the build run
# without database access; nothing connects during the build. Real values come from the
# runtime environment.
ENV NODE_ENV=production
RUN DATABASE_URL=postgres://build:build@127.0.0.1:5432/build \
    PAYLOAD_SECRET=build-time-placeholder \
    npm run build

FROM base AS runner
ENV NODE_ENV=production \
    PORT=3000 \
    HOSTNAME=0.0.0.0
RUN groupadd --system --gid 1001 nodejs && useradd --system --uid 1001 --gid nodejs nextjs

COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=builder --chown=nextjs:nodejs /app/public ./public
# Local upload folder, used only when S3 storage is not configured.
RUN mkdir -p /app/public/media && chown nextjs:nodejs /app/public/media

USER nextjs
EXPOSE 3000
# Database migrations run automatically on first request (Payload prodMigrations).
CMD ["node", "server.js"]
