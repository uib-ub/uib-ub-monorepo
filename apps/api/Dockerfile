ARG BUN_VERSION=1.4.5

FROM node:26-alpine AS base
WORKDIR /app

# Prune the monorepo down to the api workspace and its dependencies.
FROM base AS pruner
RUN npm install -g turbo@2.7.4
COPY . .
RUN turbo prune api --docker

# Install, build workspace packages, then drop dev dependencies.
FROM base AS installer
COPY --from=pruner /app/out/json/ .
RUN npm ci
COPY --from=pruner /app/out/full/ .
RUN npx turbo run build
RUN npm prune --omit=dev && rm -rf .turbo

FROM oven/bun:${BUN_VERSION}-alpine AS runner
ENV NODE_ENV=production
WORKDIR /app

RUN addgroup --system honojs && \ 
  apk upgrade --no-cache && \
  adduser --system --ingroup honojs honojs --uid 1001

COPY --from=installer --chown=honojs:honojs /app /app

WORKDIR /app/apps/api
USER honojs
EXPOSE 3009

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD ["bun", "-e", "const port=process.env.API_DEVELOPMENT_PORT||'3009';fetch('http://127.0.0.1:'+port).then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"]

CMD ["bun", "run", "src/main.ts"]
