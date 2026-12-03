# Beuk - Valhalla — Public Launch Checklist

Complete every item below before setting `PUBLIC_MODE=true` or exposing this service outside a private internal network. Every hook referenced below is marked with `// PUBLIC-HOOK:` in source (`# PUBLIC-HOOK:` in `Dockerfile`).

## 1. Authentication & Access Control
- [ ] Replace `StaticTokenAuth` / `NotImplementedAuth` (`src/server/auth.ts`) with a real identity provider (OAuth 2.0 / OIDC, SSO, or HTTP-only session cookies) registered under `AUTH_PROVIDER=custom`.
- [ ] Remove any `VITE_TTS_TOKEN` usage from frontend builds (`src/lib/apiClient.ts`) — `VITE_*` variables are baked into client bundles and are not secrets.
- [ ] Wire `<AuthGate>` (`src/components/AuthGate.tsx`) to the real session/sign-in flow and confirm unauthenticated requests to `/api/tts` return `401`.
- [ ] Verify `PUBLIC_MODE=true` fails closed at startup if `TTS_API_TOKEN`, `ALLOWED_ORIGINS`, or `HOST` are missing (`src/server/config.ts`).

## 2. Rate Limiting & Abuse Protection
- [ ] Replace `InMemoryRateLimiter` with a distributed implementation in `src/server/redisRateLimit.ts` (`RedisRateLimiter`) backed by managed Redis before running more than one server replica.
- [ ] Tune `TTS_RATE_LIMIT_PER_MIN`, `TTS_MAX_CHARS`, and `MAX_BODY_BYTES` for expected public traffic and abuse budgets.
- [ ] Confirm `429` responses emit accurate `Retry-After` headers and record `outcome: "rate_limited"` usage events.

## 3. Secrets, CORS & Network Boundary
- [ ] Store `GEMINI_API_KEY` and auth credentials in a managed secret manager (never in `.env` committed to source control or container images).
- [ ] Set `ALLOWED_ORIGINS` to exact production HTTPS origins (wildcards `*` are rejected by `src/server/config.ts`).
- [ ] Terminate TLS at a reverse proxy or load balancer (Cloud Run, ALB, Nginx, Caddy) and forward client IP headers safely (`trust proxy` configuration).
- [ ] Verify container runs as non-root (`USER node` in `Dockerfile`) with read-only root filesystem where supported.

## 4. Usage Metering, Quotas & Billing Alerts
- [ ] Replace `StdoutJsonUsageRecorder` with a persistent implementation in `DatabaseUsageRecorder` (`src/server/usage.ts`) so character counts are durably tracked per principal.
- [ ] Configure daily/monthly Gemini TTS billing alerts and per-user character quotas.
- [ ] Verify structured logs include `requestId` and never log bearer tokens, API keys, or raw PII.

## 5. Observability, Health Probes & Incident Response
- [ ] Point orchestrator liveness probes to `GET /healthz` and readiness probes to `GET /readyz`.
- [ ] Verify error responses use the standard `{ error: { code, message, requestId } }` envelope and never leak stack traces or upstream Gemini error bodies.
- [ ] Test emergency kill switch: set `FEATURE_READ_ALOUD=false` and confirm `GET /api/features` hides Read Aloud in the UI and `POST /api/tts` returns `503`.

## 6. Verification & CI Gates
- [ ] Confirm GitHub Actions CI (`.github/workflows/ci.yml`) passes `npm run lint` and `npm test` on protected main branch.
- [ ] Complete native-speaker review of Persian (`fa`), Thai (`th`), and Bengali (`bn`) manuscript packs before publishing public showcase samples.
