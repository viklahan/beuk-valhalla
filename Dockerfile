# PUBLIC-HOOK: deploy — Production multi-stage container build for Beuk - Valhalla.
# Binds HOST=0.0.0.0 inside the container only; never defaults to 0.0.0.0 in source code.

FROM node:22-alpine AS builder
WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm ci

COPY . .
RUN npm run build

FROM node:22-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV HOST=0.0.0.0
ENV PORT=3000

COPY package.json package-lock.json* ./
RUN npm ci --omit=dev && npm cache clean --force

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/server.ts ./server.ts
COPY --from=builder /app/src/server ./src/server
COPY --from=builder /app/src/utils ./src/utils
COPY --from=builder /app/src/engine ./src/engine
COPY --from=builder /app/src/types ./src/types
COPY --from=builder /app/node_modules/tsx ./node_modules/tsx

USER node
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3000/healthz || exit 1

CMD ["npx", "tsx", "server.ts"]
