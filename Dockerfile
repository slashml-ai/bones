# Multi-stage production image for Bones Unified Public Gateway (Cloud Run / Fly.io / Railway / Docker)
FROM node:22-slim AS builder
WORKDIR /app
COPY package.json package-lock.json* tsconfig.json ./
RUN npm ci
COPY packages ./packages
COPY apps ./apps
COPY power ./power
COPY .kiro ./.kiro
RUN npm run build

FROM node:22-slim AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=8080
ENV HOST=0.0.0.0
ENV RATE_LIMIT_RUNS_PER_HOUR=10
COPY package.json package-lock.json* ./
RUN npm ci --omit=dev
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/apps/necromancer-crew/sample-repo ./apps/necromancer-crew/sample-repo
COPY --from=builder /app/power ./power
COPY --from=builder /app/.kiro ./.kiro
EXPOSE 8080
CMD ["node", "--no-warnings", "dist/apps/gateway/src/server.js"]
