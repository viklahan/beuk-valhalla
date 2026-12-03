import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Code2,
  Copy,
  Download,
  KeyRound,
  Loader2,
  Play,
  RefreshCw,
  Server,
  ShieldCheck,
  Terminal,
  Webhook,
  Zap,
} from 'lucide-react';
import {
  DEFAULT_LLM_PROVIDERS,
  fetchSaasStatus,
  invokeSaasApi,
  testLlmProvider,
  type LlmProviderId,
  type LlmProvidersResponse,
  type SaasApiCallResult,
  type SaasStatusResponse,
} from '../lib/apiClient';
import { InfoTip, Tooltip } from './Tooltip';

interface SaasApiPortalViewProps {
  llmStatus: LlmProvidersResponse;
  onRefreshLlmStatus: () => void;
  onOpenAuditAgent: () => void;
}

interface EndpointSpec {
  id: string;
  method: 'GET' | 'POST';
  path: string;
  title: string;
  description: string;
  sampleBody?: Record<string, unknown>;
}

const SAMPLE_BEUK_STUDIO_MANUSCRIPT = {
  clientApp: 'beuk-studio',
  title: 'The Amber Meridian',
  author: 'K. Lindholm',
  language: 'en',
  volumeNumber: 1,
  chapters: [
    {
      id: 'ch-01',
      title: 'Station Seven at Dusk',
      text: 'Elena Vance tapped her silver cigarette case twice before stepping onto the rain-slicked platform in Vienna. She refused to surrender the encrypted ledger to Richter, knowing the ferry schedule across the Danube closed at midnight.\n\n"You cut the telegraph wire yourself," Elena told Richter, sliding the brass key across the table. "I checked the relay logs at dawn."\n\nRichter hesitated, his scar whitening in the lantern glare. "Then you already know the border checkpoint is sealed."',
    },
    {
      id: 'ch-02',
      title: 'The Cipher Ledger',
      text: 'By morning Elena Vance had decoded the third column of the ledger and confronted Colonel Marek in the archive basement. Marek claimed the microdot never arrived, yet Elena pointed to the fresh wax seal on his coat sleeve.\n\n"We burned three aliases to keep Sofia safe," Elena said, her voice steady despite the bruised ribs from the rail yard. "I am not reverting to protocol now."',
    },
  ],
};

const SAAS_ENDPOINTS: EndpointSpec[] = [
  {
    id: 'status',
    method: 'GET',
    path: '/api/v1/status',
    title: 'Service & Zero-AI Status',
    description: 'Returns API version, AI-independence confirmation, language/eReader counts, and BYOK readiness.',
  },
  {
    id: 'audit',
    method: 'POST',
    path: '/api/v1/editorial/audit',
    title: 'Full Editorial Board Audit',
    description: 'Runs deterministic Continuity Editor, 6-Gate Editorial Verdict, Conflict Escalation, and Character Depth.',
    sampleBody: SAMPLE_BEUK_STUDIO_MANUSCRIPT,
  },
  {
    id: 'character-depth',
    method: 'POST',
    path: '/api/v1/editorial/character-depth',
    title: '6D Character Depth Checker',
    description: 'Scores cast Agency, Voice, Tell Consistency, Motivation, Anti-Reset Arc, Relational Web & Knowledge Matrix.',
    sampleBody: SAMPLE_BEUK_STUDIO_MANUSCRIPT,
  },
  {
    id: 'readability',
    method: 'POST',
    path: '/api/v1/editorial/readability',
    title: '58-Language Readability',
    description: 'Computes language-calibrated reading ease, grade level, and per-chapter sentence density.',
    sampleBody: {
      clientApp: 'beuk-studio',
      title: 'European Draft Sample',
      language: 'en',
      text: '## Chapter I\nElena crossed the bridge before dusk. The wind carried salt from the harbor while the cipher clerk waited beside the stone archway.',
    },
  },
  {
    id: 'preflight',
    method: 'POST',
    path: '/api/v1/ereaders/preflight',
    title: 'eReader Compliance Preflight',
    description: 'Runs Kindle Previewer 4.0.5 (KFX) or any of 9 eReader compliance checks on a manuscript.',
    sampleBody: {
      ...SAMPLE_BEUK_STUDIO_MANUSCRIPT,
      readerId: 'kindle',
    },
  },
  {
    id: 'export',
    method: 'POST',
    path: '/api/v1/manuscript/export',
    title: 'Typeset Manuscript Export',
    description: 'Compiles a BEUK STUDIO manuscript payload or built-in volume to HTML, Markdown, TXT, or RTF.',
    sampleBody: {
      clientApp: 'beuk-studio',
      title: 'The Amber Meridian',
      author: 'K. Lindholm',
      language: 'en',
      format: 'html',
      chapters: SAMPLE_BEUK_STUDIO_MANUSCRIPT.chapters,
    },
  },
  {
    id: 'languages',
    method: 'GET',
    path: '/api/v1/languages',
    title: '58-Language Pack Catalog',
    description: 'Lists all 58 manuscript languages (27 European, 22 Indian Scheduled, 9 Asian/Middle Eastern) & BCP-47 metadata.',
  },
  {
    id: 'series',
    method: 'GET',
    path: '/api/v1/series',
    title: 'Series Bible & Continuity Registry',
    description: 'Returns trilogy volumes, cast profiles, Chekhov artifacts, handoff bridges, and CANON.md summary.',
  },
  {
    id: 'canon-validate',
    method: 'POST',
    path: '/api/v1/editorial/canon-validate',
    title: 'CANON.md Chronology Validator',
    description: 'Validates ISO-8601 dates, exact character age math, and timeline ordering for any CANON.md file.',
    sampleBody: {
      canonMarkdown:
        '# CANON\n- Series: The Amber Meridian\n\n## Characters\n| ID | Name | Birth Date | Birthplace | Nationality | Role | Persistent Tell | First Appearance | Volumes |\n| --- | --- | --- | --- | --- | --- | --- | --- | --- |\n| elena | Elena Vance | 1924-03-14 | Vienna | Austrian | Operative | Double-taps cigarette case | Vol. I Ch. I | 1 |\n\n## Chronological Events\n| ID | Date | Era | Category | Volume | Chapter | Location | Station | Characters | Title | Summary |\n| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |\n| evt-1 | 1956-10-12 | Autumn 1956 | appearance | 1 | ch-01 | Vienna | VIE-07 | elena | Station Seven | Elena arrives at Station Seven aged 32. |\n',
    },
  },
  {
    id: 'openapi',
    method: 'GET',
    path: '/api/v1/openapi.json',
    title: 'OpenAPI 3.1 Specification',
    description: 'Machine-readable OpenAPI 3.1 schema for BEUK STUDIO client SDK generation.',
  },
];

type SnippetTab = 'typescript' | 'fetch' | 'curl';

export function SaasApiPortalView({
  llmStatus = DEFAULT_LLM_PROVIDERS,
  onRefreshLlmStatus,
  onOpenAuditAgent,
}: SaasApiPortalViewProps) {
  const [saasStatus, setSaasStatus] = useState<SaasStatusResponse | null>(null);
  const [isLoadingStatus, setIsLoadingStatus] = useState<boolean>(true);
  const [testingProviderId, setTestingProviderId] = useState<LlmProviderId | null>(null);
  const [providerTestFeedback, setProviderTestFeedback] = useState<
    Record<string, { ok: boolean; message: string }>
  >({});

  // Code snippet & env copy state
  const [snippetTab, setSnippetTab] = useState<SnippetTab>('typescript');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Interactive API Playground state
  const [selectedEndpointId, setSelectedEndpointId] = useState<string>('audit');
  const [requestJsonText, setRequestJsonText] = useState<string>(() =>
    JSON.stringify(SAMPLE_BEUK_STUDIO_MANUSCRIPT, null, 2)
  );
  const [isSendingApi, setIsSendingApi] = useState<boolean>(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [apiResult, setApiResult] = useState<SaasApiCallResult | null>(null);

  const selectedEndpoint = useMemo(
    () => SAAS_ENDPOINTS.find((e) => e.id === selectedEndpointId) ?? SAAS_ENDPOINTS[0],
    [selectedEndpointId]
  );

  const originBase =
    typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : 'https://valhalla.beuk.app';

  const loadStatus = async () => {
    setIsLoadingStatus(true);
    const data = await fetchSaasStatus();
    setSaasStatus(data);
    setIsLoadingStatus(false);
    onRefreshLlmStatus();
  };

  useEffect(() => {
    let mounted = true;
    void fetchSaasStatus().then((data) => {
      if (mounted) {
        setSaasStatus(data);
        setIsLoadingStatus(false);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  const copyText = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard may be unavailable inside sandboxed frames
    }
  };

  const handleTestProvider = async (providerId: LlmProviderId) => {
    setTestingProviderId(providerId);
    try {
      const res = await testLlmProvider(providerId);
      setProviderTestFeedback((prev) => ({
        ...prev,
        [providerId]: {
          ok: true,
          message: `Connected (${res.model}) in ${res.latencyMs} ms`,
        },
      }));
    } catch (err) {
      setProviderTestFeedback((prev) => ({
        ...prev,
        [providerId]: {
          ok: false,
          message: err instanceof Error ? err.message : 'Connectivity check failed.',
        },
      }));
    } finally {
      setTestingProviderId(null);
      onRefreshLlmStatus();
      void fetchSaasStatus().then((d) => setSaasStatus(d));
    }
  };

  const handleSelectEndpoint = (ep: EndpointSpec) => {
    setSelectedEndpointId(ep.id);
    setApiError(null);
    setApiResult(null);
    if (ep.method === 'POST') {
      setRequestJsonText(JSON.stringify(ep.sampleBody ?? {}, null, 2));
    } else {
      setRequestJsonText('');
    }
  };

  const handleSendPlaygroundRequest = async () => {
    setIsSendingApi(true);
    setApiError(null);
    let parsedBody: unknown = undefined;

    if (selectedEndpoint.method === 'POST') {
      try {
        parsedBody = JSON.parse(requestJsonText || '{}');
      } catch {
        setApiError('Request body must be valid JSON.');
        setIsSendingApi(false);
        return;
      }
    }

    try {
      const result = await invokeSaasApi({
        method: selectedEndpoint.method,
        path: selectedEndpoint.path,
        body: parsedBody,
        clientApp: 'beuk-studio',
      });
      setApiResult(result);
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Request failed.');
    } finally {
      setIsSendingApi(false);
    }
  };

  const envByokTemplate = `# Central BYOK & SaaS Gateway Configuration (Server .env / Secrets)
# Leave all LLM keys blank to run 100% AI-Independent Offline Mode.
GEMINI_API_KEY=""
OPENAI_API_KEY=""
ANTHROPIC_API_KEY=""
MISTRAL_API_KEY=""
XAI_API_KEY=""

# BEUK STUDIO -> BEUK Valhalla SaaS REST API v1
SAAS_API_KEYS="beuk-studio:replace-with-strong-random-key"
BEUK_STUDIO_ORIGINS="https://studio.beuk.app,http://localhost:3001"`;

  const integrationSnippets: Record<SnippetTab, string> = {
    typescript: `// BEUK STUDIO -> BEUK Valhalla Typed SaaS Client (Zero-AI Deterministic)
export async function auditManuscriptInValhalla(payload: {
  title: string;
  author: string;
  language: string;
  chapters: Array<{ title: string; text: string }>;
}) {
  const res = await fetch('${originBase}/api/v1/editorial/audit', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-API-Key': process.env.VALHALLA_API_KEY!,
      'X-Client-App': 'beuk-studio',
    },
    body: JSON.stringify({ clientApp: 'beuk-studio', ...payload }),
  });
  if (!res.ok) throw new Error(\`Valhalla API error: \${res.status}\`);
  return res.json(); // { dossier, audit, metadata, aiUsed: false }
}`,
    fetch: `const response = await fetch('${originBase}/api/v1/editorial/character-depth', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    Authorization: 'Bearer <YOUR_BEUK_STUDIO_KEY>',
    'X-Client-App': 'beuk-studio',
  },
  body: JSON.stringify({
    title: 'The Amber Meridian',
    language: 'en',
    chapters: [{ title: 'Chapter I', text: 'Elena Vance refused to surrender...' }],
  }),
});
const { characterDepth } = await response.json();`,
    curl: `curl -X POST '${originBase}/api/v1/editorial/audit' \\
  -H 'Content-Type: application/json' \\
  -H 'X-API-Key: <YOUR_BEUK_STUDIO_KEY>' \\
  -H 'X-Client-App: beuk-studio' \\
  -d '{"title":"The Amber Meridian","language":"en","chapters":[{"title":"Chapter I","text":"Elena Vance stepped onto the Vienna platform."}]}'`,
  };

  return (
    <div className="flex-1 overflow-y-auto bg-[#F8F8F6]">
      <div className="max-w-6xl mx-auto px-8 py-8 space-y-8">
        {/* Page Header */}
        <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-[#E4E4E7]">
          <div className="space-y-1.5 max-w-2xl">
            <p className="font-mono text-[11px] uppercase tracking-wider text-[#1D4ED8] font-semibold">
              Central BYOK Vault &amp; SaaS API Gateway
            </p>
            <h1 className="font-editorial text-2xl font-semibold text-[#18181B]">
              BEUK Valhalla — Zero-AI Core, Central BYOK &amp; BEUK STUDIO API v1
            </h1>
            <p className="text-sm text-[#52525B] leading-relaxed">
              Manage optional Top-5 BYOK LLM credentials centrally on the server and connect
              external applications such as <strong className="text-[#18181B]">BEUK STUDIO</strong>{' '}
              directly to Valhalla&apos;s deterministic editorial, continuity, character depth,
              58-language readability, and 9-eReader preflight REST endpoints.
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <Tooltip content="Refresh live server status and BYOK provider readiness" side="bottom">
              <button
                type="button"
                onClick={() => void loadStatus()}
                disabled={isLoadingStatus}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-white border border-[#D4D4D8] hover:border-[#A1A1AA] text-[#18181B] rounded-md transition-colors"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${isLoadingStatus ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                <span>Refresh Status</span>
              </button>
            </Tooltip>
            <Tooltip content="Open the Editorial Board & Character Depth workspace" side="bottom">
              <button
                type="button"
                onClick={onOpenAuditAgent}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-[#18181B] hover:bg-[#27272A] text-white rounded-md transition-colors"
              >
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Editorial Board</span>
              </button>
            </Tooltip>
          </div>
        </div>

        {/* Section 1: 100% AI-Independence Guarantee Banner */}
        <section className="bg-white border border-[#E4E4E7] rounded-md p-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-3 max-w-3xl">
              <div className="w-9 h-9 rounded-md bg-[#ECFDF5] border border-[#15803D]/25 flex items-center justify-center shrink-0 mt-0.5">
                <ShieldCheck className="w-5 h-5 text-[#15803D]" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h2 className="text-sm font-semibold text-[#18181B]">
                    100% AI-Independent Core Architecture Verified
                  </h2>
                  <span className="font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 bg-[#ECFDF5] text-[#15803D] border border-[#15803D]/25 rounded">
                    Zero AI Keys Required
                  </span>
                </div>
                <p className="text-xs text-[#52525B] leading-relaxed">
                  Every editorial and publishing capability in Beuk - Valhalla runs deterministically
                  in local TypeScript &amp; Node.js with zero external AI calls: 58-language
                  typesetting, all 7 export formats + ZIP box sets, Chronology Timeline, Continuity
                  Editor, 6-Dimension Character Depth Checker, Knowledge Matrix, Conflict Escalation,
                  9 eReader Simulators (including Kindle Previewer 4.0.5), Browser Read Aloud, and
                  every <code className="font-mono text-[#18181B]">/api/v1/*</code> SaaS endpoint.
                  BYOK LLM providers below are strictly optional second-opinion add-ons.
                </p>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4 shrink-0 text-right font-mono tabular-nums">
              <div>
                <span className="block text-[10px] uppercase text-[#71717A]">Languages</span>
                <span className="text-base font-semibold text-[#18181B]">
                  {saasStatus?.capabilities.languagesCount ?? 58}
                </span>
              </div>
              <div>
                <span className="block text-[10px] uppercase text-[#71717A]">eReaders</span>
                <span className="text-base font-semibold text-[#18181B]">
                  {saasStatus?.capabilities.ereadersCount ?? 9}
                </span>
              </div>
              <div>
                <span className="block text-[10px] uppercase text-[#71717A]">AI Dependency</span>
                <span className="text-base font-semibold text-[#15803D]">0%</span>
              </div>
            </div>
          </div>
        </section>

        {/* Section 2: Central BYOK Hub (Top 5 LLMs — Server-Side Secrets Only) */}
        <section className="bg-white border border-[#E4E4E7] rounded-md overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E4E4E7] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-[#1D4ED8]" aria-hidden="true" />
              <h2 className="text-sm font-semibold text-[#18181B]">
                Central BYOK Provider Hub (Top 5 LLMs)
              </h2>
              <InfoTip content="All BYOK API keys live centrally in your server environment (.env / Secrets) and are never stored in browser localStorage or exposed to client JavaScript." />
            </div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-[11px] text-[#52525B]">
                {llmStatus.configuredCount} of {llmStatus.providers.length} configured on server
              </span>
              <button
                type="button"
                onClick={() => void copyText('env-template', envByokTemplate)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium bg-[#F8F8F6] hover:bg-[#F1F1EE] border border-[#D4D4D8] text-[#18181B] rounded transition-colors"
              >
                {copiedId === 'env-template' ? (
                  <Check className="w-3.5 h-3.5 text-[#15803D]" aria-hidden="true" />
                ) : (
                  <Copy className="w-3.5 h-3.5 text-[#52525B]" aria-hidden="true" />
                )}
                <span>{copiedId === 'env-template' ? 'Copied .env Block' : 'Copy .env Template'}</span>
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E4E4E7] bg-[#FAFAF9] text-[11px] font-mono uppercase tracking-wider text-[#71717A]">
                  <th className="py-2.5 px-5 font-medium">Provider</th>
                  <th className="py-2.5 px-4 font-medium">Server Secret Variable</th>
                  <th className="py-2.5 px-4 font-medium">Active Model</th>
                  <th className="py-2.5 px-4 font-medium">Status</th>
                  <th className="py-2.5 px-5 font-medium text-right">Live Connectivity</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F1EE] text-xs">
                {llmStatus.providers.map((provider) => {
                  const isTesting = testingProviderId === provider.id;
                  const feedback = providerTestFeedback[provider.id];
                  const dotClass =
                    provider.status === 'active'
                      ? 'bg-[#15803D]'
                      : provider.status === 'reauth_needed'
                      ? 'bg-[#D97706]'
                      : 'bg-[#A1A1AA]';
                  const statusLabel =
                    provider.status === 'active'
                      ? 'Active'
                      : provider.status === 'reauth_needed'
                      ? 'Re-auth needed'
                      : 'Not configured';

                  return (
                    <tr key={provider.id} className="hover:bg-[#FAFAF9]">
                      <td className="py-3 px-5">
                        <div className="font-semibold text-[#18181B]">{provider.label}</div>
                        <div className="text-[11px] text-[#71717A]">{provider.vendor}</div>
                      </td>
                      <td className="py-3 px-4 font-mono text-[11px] text-[#18181B]">
                        <code className="px-1.5 py-0.5 bg-[#F4F4F5] border border-[#E4E4E7] rounded">
                          {provider.envVarName}
                        </code>
                      </td>
                      <td className="py-3 px-4 font-mono text-[11px] text-[#52525B]">
                        {provider.defaultModel}
                      </td>
                      <td className="py-3 px-4">
                        <div className="inline-flex items-center gap-1.5">
                          <span className={`w-2 h-2 rounded-full ${dotClass}`} aria-hidden="true" />
                          <span className="font-mono text-[11px] text-[#18181B]">{statusLabel}</span>
                        </div>
                        {feedback && (
                          <p
                            className={`mt-1 text-[11px] ${
                              feedback.ok ? 'text-[#15803D]' : 'text-[#B45309]'
                            }`}
                          >
                            {feedback.message}
                          </p>
                        )}
                      </td>
                      <td className="py-3 px-5 text-right">
                        <button
                          type="button"
                          onClick={() => void handleTestProvider(provider.id)}
                          disabled={!provider.configured || isTesting}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-medium rounded border border-[#D4D4D8] bg-white hover:bg-[#F8F8F6] disabled:opacity-45 disabled:cursor-not-allowed text-[#18181B] transition-colors"
                        >
                          {isTesting ? (
                            <Loader2 className="w-3 h-3 animate-spin" aria-hidden="true" />
                          ) : (
                            <Zap className="w-3 h-3 text-[#1D4ED8]" aria-hidden="true" />
                          )}
                          <span>{isTesting ? 'Probing…' : 'Test Key'}</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="px-5 py-3 bg-[#FAFAF9] border-t border-[#E4E4E7] text-[11px] text-[#52525B] flex flex-wrap items-center justify-between gap-2">
            <span>
              Security policy: API keys are read exclusively from server-side{' '}
              <code className="font-mono text-[#18181B]">process.env</code> (configure once in your
              hosting Secrets or <code className="font-mono text-[#18181B]">.env</code>). Browser
              clients never receive raw secrets.
            </span>
            <span className="font-mono text-[#71717A]">
              Cloud TTS Model: {llmStatus.ttsModel || 'gemini-3.8-flash-lite-tts'}
            </span>
          </div>
        </section>

        {/* Section 3: BEUK STUDIO <-> BEUK Valhalla SaaS REST API v1 Gateway */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left column: Gateway Config & Endpoint Catalog */}
          <div className="lg:col-span-6 space-y-5">
            <div className="bg-white border border-[#E4E4E7] rounded-md p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Server className="w-4 h-4 text-[#1D4ED8]" aria-hidden="true" />
                  <h2 className="text-sm font-semibold text-[#18181B]">
                    BEUK STUDIO SaaS API v1 Gateway
                  </h2>
                </div>
                <a
                  href="/api/v1/openapi.json"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-mono font-medium bg-[#F8F8F6] hover:bg-[#F1F1EE] border border-[#D4D4D8] text-[#1D4ED8] rounded"
                >
                  <Download className="w-3 h-3" aria-hidden="true" />
                  <span>OpenAPI 3.1 JSON</span>
                </a>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 bg-[#FAFAF9] border border-[#E4E4E7] rounded">
                  <span className="block font-mono text-[10px] uppercase text-[#71717A] mb-1">
                    Base Endpoint URL
                  </span>
                  <div className="flex items-center justify-between gap-2">
                    <code className="font-mono text-[11px] text-[#18181B] truncate">
                      {originBase}/api/v1
                    </code>
                    <button
                      type="button"
                      onClick={() => void copyText('base-url', `${originBase}/api/v1`)}
                      className="text-[#52525B] hover:text-[#18181B] shrink-0"
                      aria-label="Copy Base URL"
                    >
                      {copiedId === 'base-url' ? (
                        <Check className="w-3.5 h-3.5 text-[#15803D]" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>
                <div className="p-3 bg-[#FAFAF9] border border-[#E4E4E7] rounded">
                  <span className="block font-mono text-[10px] uppercase text-[#71717A] mb-1">
                    Accepted Auth Headers
                  </span>
                  <code className="font-mono text-[11px] text-[#18181B] block">
                    X-API-Key &amp; Authorization: Bearer
                  </code>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 pt-1 text-xs font-mono tabular-nums">
                <div className="p-2.5 border border-[#E4E4E7] rounded">
                  <span className="block text-[10px] text-[#71717A] uppercase">Auth Mode</span>
                  <span className="font-semibold text-[#18181B]">
                    {saasStatus?.auth.provider ?? 'static'}
                  </span>
                </div>
                <div className="p-2.5 border border-[#E4E4E7] rounded">
                  <span className="block text-[10px] text-[#71717A] uppercase">SaaS Keys</span>
                  <span className="font-semibold text-[#18181B]">
                    {saasStatus?.auth.saasClientKeysConfigured ?? 0} client(s)
                  </span>
                </div>
                <div className="p-2.5 border border-[#E4E4E7] rounded">
                  <span className="block text-[10px] text-[#71717A] uppercase">Studio CORS</span>
                  <span className="font-semibold text-[#18181B]">
                    {saasStatus?.auth.beukStudioOriginsConfigured ?? 0} origin(s)
                  </span>
                </div>
              </div>
            </div>

            {/* Endpoint Directory */}
            <div className="bg-white border border-[#E4E4E7] rounded-md overflow-hidden">
              <div className="px-5 py-3.5 border-b border-[#E4E4E7] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Webhook className="w-4 h-4 text-[#1D4ED8]" aria-hidden="true" />
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[#18181B]">
                    REST API v1 Endpoints ({SAAS_ENDPOINTS.length})
                  </h3>
                </div>
                <span className="font-mono text-[10px] text-[#71717A]">Click any route to test</span>
              </div>
              <div className="divide-y divide-[#F1F1EE]">
                {SAAS_ENDPOINTS.map((ep) => {
                  const active = ep.id === selectedEndpointId;
                  return (
                    <button
                      key={ep.id}
                      type="button"
                      onClick={() => handleSelectEndpoint(ep)}
                      className={`w-full text-left px-5 py-3 transition-colors flex items-start justify-between gap-3 ${
                        active ? 'bg-[#EFF6FF]/70' : 'hover:bg-[#FAFAF9]'
                      }`}
                    >
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span
                            className={`font-mono text-[10px] font-semibold px-1.5 py-0.5 rounded ${
                              ep.method === 'GET'
                                ? 'bg-[#ECFDF5] text-[#15803D]'
                                : 'bg-[#EFF6FF] text-[#1D4ED8]'
                            }`}
                          >
                            {ep.method}
                          </span>
                          <code className="font-mono text-xs text-[#18181B] font-medium truncate">
                            {ep.path}
                          </code>
                        </div>
                        <p className="text-[11px] text-[#52525B] leading-snug">{ep.description}</p>
                      </div>
                      {active && (
                        <CheckCircle2
                          className="w-4 h-4 text-[#1D4ED8] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right column: Interactive Live API Tester & BEUK STUDIO Code Snippets */}
          <div className="lg:col-span-6 space-y-5">
            {/* Interactive API Tester */}
            <div className="bg-white border border-[#E4E4E7] rounded-md overflow-hidden">
              <div className="px-5 py-3.5 border-b border-[#E4E4E7] flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <Terminal className="w-4 h-4 text-[#1D4ED8] shrink-0" aria-hidden="true" />
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[#18181B] truncate">
                    Live API Playground — {selectedEndpoint.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => void handleSendPlaygroundRequest()}
                  disabled={isSendingApi}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-50 text-white rounded transition-colors shrink-0"
                >
                  {isSendingApi ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                  ) : (
                    <Play className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  <span>{isSendingApi ? 'Calling…' : 'Send Live Request'}</span>
                </button>
              </div>

              <div className="p-4 space-y-3">
                <div className="flex items-center gap-2 font-mono text-xs bg-[#FAFAF9] border border-[#E4E4E7] rounded px-3 py-2">
                  <span
                    className={`font-semibold ${
                      selectedEndpoint.method === 'GET' ? 'text-[#15803D]' : 'text-[#1D4ED8]'
                    }`}
                  >
                    {selectedEndpoint.method}
                  </span>
                  <span className="text-[#18181B] truncate">{selectedEndpoint.path}</span>
                </div>

                {selectedEndpoint.method === 'POST' && (
                  <div className="space-y-1">
                    <label
                      htmlFor="saas-json-payload"
                      className="block font-mono text-[10px] uppercase tracking-wider text-[#71717A]"
                    >
                      JSON Request Body (Editable BEUK STUDIO Payload)
                    </label>
                    <textarea
                      id="saas-json-payload"
                      value={requestJsonText}
                      onChange={(e) => setRequestJsonText(e.target.value)}
                      rows={9}
                      spellCheck={false}
                      className="w-full font-mono text-[11px] leading-relaxed p-3 bg-[#18181B] text-[#F4F4F5] rounded border border-[#27272A] focus:outline-none focus:border-[#1D4ED8]"
                    />
                  </div>
                )}

                {apiError && (
                  <div className="p-3 bg-[#FEF2F2] border border-[#DC2626]/30 text-xs text-[#991B1B] rounded">
                    {apiError}
                  </div>
                )}

                {apiResult && (
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] font-mono">
                      <div className="flex items-center gap-2">
                        <span
                          className={`px-1.5 py-0.5 rounded font-semibold ${
                            apiResult.ok
                              ? 'bg-[#ECFDF5] text-[#15803D]'
                              : 'bg-[#FEF2F2] text-[#B91C1C]'
                          }`}
                        >
                          HTTP {apiResult.status}
                        </span>
                        <span className="text-[#52525B]">{apiResult.latencyMs} ms</span>
                      </div>
                      {apiResult.requestId && (
                        <span className="text-[#71717A] truncate max-w-[200px]">
                          req: {apiResult.requestId.slice(0, 8)}
                        </span>
                      )}
                    </div>
                    <pre className="max-h-72 overflow-auto p-3 bg-[#FAFAF9] border border-[#E4E4E7] rounded font-mono text-[11px] leading-relaxed text-[#18181B]">
                      {JSON.stringify(apiResult.data, null, 2)}
                    </pre>
                  </div>
                )}
              </div>
            </div>

            {/* BEUK STUDIO Integration Code Snippets */}
            <div className="bg-white border border-[#E4E4E7] rounded-md overflow-hidden">
              <div className="px-5 py-3 border-b border-[#E4E4E7] flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Code2 className="w-4 h-4 text-[#1D4ED8]" aria-hidden="true" />
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[#18181B]">
                    BEUK STUDIO Integration Snippets
                  </h3>
                </div>
                <div className="flex items-center gap-1">
                  {(['typescript', 'fetch', 'curl'] as const).map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setSnippetTab(tab)}
                      className={`px-2 py-1 text-[11px] font-mono rounded transition-colors ${
                        snippetTab === tab
                          ? 'bg-[#18181B] text-white'
                          : 'text-[#52525B] hover:bg-[#F1F1EE]'
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => void copyText(`snippet-${snippetTab}`, integrationSnippets[snippetTab])}
                    className="ml-1 inline-flex items-center gap-1 px-2 py-1 text-[11px] border border-[#D4D4D8] rounded hover:bg-[#F8F8F6] text-[#18181B]"
                  >
                    {copiedId === `snippet-${snippetTab}` ? (
                      <Check className="w-3 h-3 text-[#15803D]" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                    <span>{copiedId === `snippet-${snippetTab}` ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
              </div>
              <pre className="p-4 bg-[#18181B] text-[#E4E4E7] font-mono text-[11px] leading-relaxed overflow-x-auto">
                {integrationSnippets[snippetTab]}
              </pre>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
