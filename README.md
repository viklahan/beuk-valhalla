# Beuk - Valhalla

Internal multi-format manuscript stress-test harness for verifying RTF, DOCX, ODT, HTML, Markdown, TXT, and EPUB 3.0 converters across 38 languages (including all 22 Indian Scheduled Languages), right-to-left scripts, equations, nested tables, high-resolution JPEG plates, and 1,000+ footnotes.

## Local Development

Requirements: Node.js 22+ and npm.

```bash
npm install
cp .env.example .env
# Set GEMINI_API_KEY in .env if you want to test Read Aloud (/api/tts)
npm run dev
```

`npm run dev` starts the Express + Vite server on `http://127.0.0.1:3000` (or `PORT`). Manuscript generation and multi-format exports run entirely in the browser without `GEMINI_API_KEY`; Read Aloud requires `GEMINI_API_KEY`.

## Tests & Checks

```bash
npm run lint   # TypeScript type-check (tsc --noEmit)
npm test       # Vitest suite (7 emitters, all 38 languages, TTS & auth/rate-limit hooks)
npm run build  # Production Vite build
```

## Environment Variables

All environment variables are validated once at startup in `src/server/config.ts`. Invalid values cause an immediate exit with code `1`.

| Variable | Default | Required in `PUBLIC_MODE=true` | Purpose |
| --- | --- | --- | --- |
| `NODE_ENV` | `development` | No (`production` recommended) | Runtime mode (`development` \| `production` \| `test`) |
| `PORT` | `3000` | No | Listening TCP port (`1–65535`) |
| `HOST` | `127.0.0.1` | **Yes** (must be explicit) | Bind address (`0.0.0.0` set in `Dockerfile` only) |
| `PUBLIC_MODE` | `false` | — | Enables fail-closed startup & auth enforcement |
| `GEMINI_API_KEY` | unset | Required for `/api/tts` | Server-side Gemini API key |
| `TTS_MODEL` | `gemini-3.8-flash-lite-tts` | No | Gemini TTS model identifier |
| `AUTH_PROVIDER` | `static` | Recommended (`static` or `custom`) | `static` \| `none` \| `custom`; `none` or unset under `PUBLIC_MODE=true` fails closed with `503` |
| `TTS_API_TOKEN` | unset | **Yes** | Shared bearer token checked with `crypto.timingSafeEqual` |
| `TTS_RATE_LIMIT_PER_MIN` | `30` | No | Sliding-window requests per minute per principal/IP |
| `ALLOWED_ORIGINS` | empty | **Yes** (non-empty, no `*`) | Comma-separated CORS allow-list; empty in dev = same-origin only |
| `MAX_BODY_BYTES` | `1mb` | No | Express JSON body size limit |
| `TTS_MAX_CHARS` | `2400` | No | Server-side character truncation cap for `/api/tts` |
| `FEATURE_READ_ALOUD` | `true` | No | Toggles Read Aloud UI and `POST /api/tts` |
| `FEATURE_TTS_CACHE` | `true` | No | Toggles bounded in-memory TTS response cache |
| `VITE_TTS_TOKEN` | unset | **Do not use** | Browser-visible internal convenience token only (not a secret) |

## Feature Flags

Runtime flags are read from `FEATURE_*` env vars on the server and exposed at `GET /api/features`. The frontend fetches `/api/features` once at startup and hides Read Aloud when `FEATURE_READ_ALOUD=false`, allowing emergency disablement without rebuilding the client bundle.

## Public-Readiness Hooks

Every hook below is tagged with `// PUBLIC-HOOK:` (or `# PUBLIC-HOOK:` in `Dockerfile`) and defaults to internal-safe behavior while failing closed under `PUBLIC_MODE=true`:

| Hook | Location | Internal Default | Public Behavior / Placeholder |
| --- | --- | --- | --- |
| Startup Config | `src/server/config.ts` | `127.0.0.1:3000`, `PUBLIC_MODE=false` | Exits `1` if `TTS_API_TOKEN`, `ALLOWED_ORIGINS`, or `HOST` missing |
| Auth Provider | `src/server/auth.ts` | `StaticTokenAuth` (allows local dev if token unset) | Timing-safe token check (`401`); `NotImplementedAuth` (`503`) if `none`/unset |
| Rate Limiter | `src/server/rateLimit.ts`, `src/server/redisRateLimit.ts` | `InMemoryRateLimiter` (`429` + `Retry-After`) | `RedisRateLimiter` stub throws until configured |
| Usage Metering | `src/server/usage.ts` | `StdoutJsonUsageRecorder` (structured JSON) | `DatabaseUsageRecorder` stub throws until configured |
| CORS & Origins | `src/server/createApp.ts` | Same-origin only when `ALLOWED_ORIGINS` empty | Strict allow-list; wildcard `*` rejected |
| Feature Flags | `src/server/features.ts`, `src/App.tsx` | `FEATURE_READ_ALOUD=true` | `GET /api/features` hides disabled UI & returns `503` on route |
| Health & Errors | `src/server/createApp.ts` | `GET /healthz`, `GET /readyz`, error envelope | Standard `{ error: { code, message, requestId } }`, sanitized errors |
| Frontend Gate & Client | `src/lib/apiClient.ts`, `src/components/AuthGate.tsx` | Renders workspace directly | Renders `"Sign in is not configured"` when public auth is placeholder |
| Container Deployment | `Dockerfile`, `.dockerignore` | Multi-stage production build | Non-root `node` user, `HOST=0.0.0.0` inside container only |

Before enabling `PUBLIC_MODE=true` in production, complete every item in [`docs/PUBLIC_CHECKLIST.md`](docs/PUBLIC_CHECKLIST.md).
