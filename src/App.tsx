import React, { useEffect, useMemo, useState } from 'react';
import BeukMark from './BeukMark';
import type { BookManifest } from './engine/manifestGenerator';
import {
  DEVANAGARI_LANGUAGES,
  type LegacyFontCatalogEntry,
  type LegacyFontFamily,
  type LegacyFontVersion,
} from './engine/producers/legacyFontEncoding';
import type {
  ProducerId,
  ProducerProfile,
  TrapDefinition,
  TrapId,
} from './engine/producers/types';
import { useTheme } from './theme';
import type {
  CorpusMode,
  CorpusSize,
  ExportFormatId,
  ManuscriptLanguage,
  SeriesVolumeNumber,
} from './types/manuscript';

interface ApiLanguageItem {
  code: ManuscriptLanguage;
  bcp47: string;
  direction: 'ltr' | 'rtl';
  englishLabel: string;
  nativeLabel: string;
  scriptTag: string;
  scriptFamily: string;
  region: 'european' | 'indian-scheduled' | 'asian-middle-eastern';
}

interface GeneratedBookEntry {
  slug: string;
  manifestId: string;
  manifestUrl: string;
  totalBytes: number;
  manifest: BookManifest;
}

interface CanonValidationSummary {
  ok: boolean;
  checkedCharacters: number;
  checkedEvents: number;
  auditedManuscriptChapters: number;
  errorCount: number;
  warningCount: number;
}

const ALL_FORMATS: ExportFormatId[] = ['docx', 'rtf', 'odt', 'html', 'md', 'txt', 'epub'];

function formatBytes(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  if (bytes >= 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${bytes} B`;
}

export default function App() {
  const [theme, toggleTheme] = useTheme();
  const [languages, setLanguages] = useState<ApiLanguageItem[]>([]);
  const [producerProfiles, setProducerProfiles] = useState<ProducerProfile[]>([]);
  const [trapDefs, setTrapDefs] = useState<TrapDefinition[]>([]);
  const [legacyFontCatalog, setLegacyFontCatalog] = useState<LegacyFontCatalogEntry[]>([]);
  const [search, setSearch] = useState('');
  const [selectedLangs, setSelectedLangs] = useState<ManuscriptLanguage[]>(['en', 'ar', 'hi', 'ja']);
  const [mode, setMode] = useState<CorpusMode>('stress');
  const [producer, setProducer] = useState<ProducerId>('reference');
  const [selectedTraps, setSelectedTraps] = useState<TrapId[]>([]);
  const [legacyFontFamily, setLegacyFontFamily] = useState<LegacyFontFamily>('shreelipi');
  const [legacyFontVersion, setLegacyFontVersion] = useState<LegacyFontVersion>('7');
  const [legacyFontName, setLegacyFontName] = useState<string>('SHREE-DEV7-0714');
  const [legacyFontLanguage, setLegacyFontLanguage] = useState<ManuscriptLanguage>('mr');
  const [size, setSize] = useState<CorpusSize>('small');
  const [seed, setSeed] = useState<number>(42);
  const [volumeNumber, setVolumeNumber] = useState<SeriesVolumeNumber>(1);
  const [formats, setFormats] = useState<Record<ExportFormatId, boolean>>({
    docx: true,
    rtf: true,
    odt: true,
    html: true,
    md: true,
    txt: true,
    epub: true,
  });
  const [features, setFeatures] = useState({
    includeFootnotes: true,
    includeNestedTables: true,
    includeDeepBullets: true,
    includeEmbeddedPlates: true,
    includeScholarlyApparatus: true,
    includeUnicodeEdgeCases: true,
    includeDropCaps: true,
    includeRunningHeaders: true,
  });

  const [isGenerating, setIsGenerating] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState<string | null>(null);
  const [readyBundle, setReadyBundle] = useState<{
    href: string;
    filename: string;
    byteLength: number;
    isBlob: boolean;
  } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (readyBundle?.isBlob) {
        URL.revokeObjectURL(readyBundle.href);
      }
    };
  }, [readyBundle]);
  const [books, setBooks] = useState<GeneratedBookEntry[]>([]);
  const [activeBookIdx, setActiveBookIdx] = useState(0);
  const [activeTab, setActiveTab] = useState<'overview' | 'structure' | 'sections' | 'limitations' | 'json'>('overview');
  const [expandedSectionId, setExpandedSectionId] = useState<string | null>(null);
  const [copiedJson, setCopiedJson] = useState(false);
  const [canonStatus, setCanonStatus] = useState<CanonValidationSummary | null>(null);
  const [isCheckingCanon, setIsCheckingCanon] = useState(false);

  useEffect(() => {
    fetch('/api/v1/languages')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => {
        if (Array.isArray(data.languages)) {
          setLanguages(data.languages);
        }
      })
      .catch((err) => {
        setErrorMsg(`Failed to load language registry: ${err instanceof Error ? err.message : String(err)}`);
      });

    fetch('/api/v1/producers')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => {
        if (Array.isArray(data.producers)) setProducerProfiles(data.producers);
        if (Array.isArray(data.traps)) setTrapDefs(data.traps);
        if (Array.isArray(data.legacyFontCatalog)) setLegacyFontCatalog(data.legacyFontCatalog);
      })
      .catch((err) => {
        setErrorMsg(`Failed to load producer registry: ${err instanceof Error ? err.message : String(err)}`);
      });
  }, []);

  const filteredLanguages = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return languages;
    return languages.filter(
      (l) =>
        l.code.toLowerCase().includes(q) ||
        l.bcp47.toLowerCase().includes(q) ||
        l.englishLabel.toLowerCase().includes(q) ||
        l.nativeLabel.toLowerCase().includes(q) ||
        l.scriptFamily.toLowerCase().includes(q)
    );
  }, [languages, search]);

  const groupedLanguages = useMemo(() => {
    return {
      european: filteredLanguages.filter((l) => l.region === 'european'),
      indian: filteredLanguages.filter((l) => l.region === 'indian-scheduled'),
      asianMe: filteredLanguages.filter((l) => l.region === 'asian-middle-eastern'),
    };
  }, [filteredLanguages]);

  const selectedFormats = useMemo(
    () => ALL_FORMATS.filter((f) => formats[f]),
    [formats]
  );

  const activeProducerProfile = useMemo(
    () => producerProfiles.find((p) => p.id === producer) ?? null,
    [producerProfiles, producer]
  );

  const isSaneMode = mode === 'sane';
  const isSeededMoleActive = !isSaneMode && selectedTraps.includes('seeded-mole');
  const isLegacyFontActive = !isSaneMode && selectedTraps.includes('legacy-font-encoding');

  const activeLegacyFontEntry = useMemo(
    () =>
      legacyFontCatalog.find(
        (entry) =>
          entry.fontFamily === legacyFontFamily && entry.version === legacyFontVersion
      ) ?? null,
    [legacyFontCatalog, legacyFontFamily, legacyFontVersion]
  );

  const cliCommand = useMemo(() => {
    const langArg = selectedLangs.length === 58 ? 'all' : selectedLangs.join(',') || 'en';
    const fmtArg =
      selectedFormats.length === ALL_FORMATS.length
        ? ''
        : ` --formats ${selectedFormats.join(',')}`;
    if (isSaneMode) {
      return `npx valhalla generate --lang ${langArg} --mode sane --size ${size} --seed ${seed}${fmtArg} --out ./corpus`;
    }
    const prodArg = producer !== 'reference' ? ` --producer ${producer}` : '';
    const trapArg = selectedTraps.length > 0 ? ` --trap ${selectedTraps.join(',')}` : '';
    const legacyArg = isLegacyFontActive
      ? ` --legacy-font-family ${legacyFontFamily} --legacy-font-version ${legacyFontVersion} --legacy-font-name ${legacyFontName} --legacy-font-lang ${legacyFontLanguage}`
      : '';
    const volArg = volumeNumber !== 1 ? ` --volume ${volumeNumber}` : '';
    return `npx valhalla generate --lang ${langArg}${prodArg}${trapArg}${legacyArg} --size ${size} --seed ${seed}${volArg}${fmtArg} --out ./corpus`;
  }, [
    isSaneMode,
    selectedLangs,
    producer,
    selectedTraps,
    isLegacyFontActive,
    legacyFontFamily,
    legacyFontVersion,
    legacyFontName,
    legacyFontLanguage,
    selectedFormats,
    size,
    seed,
    volumeNumber,
  ]);

  const toggleLanguage = (code: ManuscriptLanguage) => {
    setSelectedLangs((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]
    );
  };

  const toggleTrap = (id: TrapId) => {
    if (id === 'seeded-mole') {
      if (selectedTraps.includes('seeded-mole')) {
        setSelectedTraps([]);
      } else {
        setSelectedTraps(['seeded-mole']);
        setSize('full');
      }
      return;
    }
    if (selectedTraps.includes('seeded-mole')) {
      return;
    }
    const turningOn = !selectedTraps.includes(id);
    if (id === 'legacy-font-encoding' && turningOn) {
      const hasDevanagari = selectedLangs.some((c) =>
        (DEVANAGARI_LANGUAGES as readonly string[]).includes(c)
      );
      if (!hasDevanagari) {
        setSelectedLangs([legacyFontLanguage]);
      }
    }
    setSelectedTraps((prev) =>
      prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]
    );
  };

  const handleLegacyVersionChange = (nextVersion: LegacyFontVersion) => {
    setLegacyFontVersion(nextVersion);
    const matching = legacyFontCatalog.find(
      (e) => e.fontFamily === legacyFontFamily && e.version === nextVersion
    );
    setLegacyFontName(
      matching?.defaultFontName ?? (nextVersion === '4-6' ? 'SHREE-DEV-0708' : 'SHREE-DEV7-0714')
    );
  };

  const handleLegacyLanguageChange = (nextLang: ManuscriptLanguage) => {
    setLegacyFontLanguage(nextLang);
    if (isLegacyFontActive && !selectedLangs.includes(nextLang)) {
      setSelectedLangs((prev) => [...prev, nextLang]);
    }
  };

  const buildPayload = (responseType: 'json' | 'zip' | 'zip-staged') => ({
    languages: selectedLangs,
    mode,
    producer: isSaneMode ? ('reference' as ProducerId) : producer,
    ...(!isSaneMode && selectedTraps.length > 0 ? { traps: selectedTraps } : {}),
    ...(isLegacyFontActive
      ? {
          legacyFont: {
            fontFamily: legacyFontFamily,
            version: legacyFontVersion,
            language: legacyFontLanguage,
            fontName: legacyFontName,
          },
        }
      : {}),
    size,
    seed: Number.isFinite(seed) ? Math.trunc(seed) : 42,
    volumeNumber,
    formats: selectedFormats,
    features: isSaneMode
      ? {
          includeRunningHeaders: features.includeRunningHeaders,
          includeDropCaps: features.includeDropCaps,
        }
      : features,
    responseType,
  });

  const handleGenerateManifests = async () => {
    if (selectedLangs.length === 0) {
      setErrorMsg('Select at least one language.');
      return;
    }
    if (selectedFormats.length === 0) {
      setErrorMsg('Select at least one output format.');
      return;
    }

    setErrorMsg(null);
    setIsGenerating(true);
    try {
      const res = await fetch('/api/v1/manuscript/export', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(buildPayload('json')),
      });
      const body = await res.json();
      if (!res.ok) {
        throw new Error(body.error || `HTTP ${res.status}`);
      }
      setBooks(body.books || []);
      setActiveBookIdx(0);
      setExpandedSectionId(null);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : String(err));
    } finally {
      setIsGenerating(false);
    }
  };

  const triggerBrowserDownload = (href: string, filename: string) => {
    const a = document.createElement('a');
    a.href = href;
    a.download = filename;
    a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleDownloadZip = async () => {
    if (selectedLangs.length === 0 || selectedFormats.length === 0) {
      setErrorMsg('Select at least one language and one format.');
      return;
    }

    setErrorMsg(null);
    setReadyBundle(null);
    setIsDownloading(true);
    setDownloadProgress('Packaging Deterministic ZIP…');
    try {
      const stageRes = await fetch('/api/v1/manuscript/export', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(buildPayload('zip-staged')),
      });
      if (!stageRes.ok) {
        const errBody = await stageRes.json().catch(() => ({}));
        throw new Error(errBody.error || `HTTP ${stageRes.status}`);
      }
      const staged: {
        downloadUrl: string;
        filename: string;
        byteLength: number;
        chunkSize?: number;
      } = await stageRes.json();

      const totalBytes = staged.byteLength;
      const chunkSize = staged.chunkSize && staged.chunkSize > 0 ? staged.chunkSize : 8 * 1024 * 1024;
      const directDownloadLimit = 24 * 1024 * 1024;
      const label = selectedLangs.length === 1 ? selectedLangs[0] : `${selectedLangs.length}langs`;
      const filename =
        staged.filename ||
        (isSaneMode
          ? `valhalla-${label}-sane-${size}-seed${seed}.zip`
          : `valhalla-vol${volumeNumber}-${label}-${producer}-${size}-seed${seed}.zip`);

      if (totalBytes <= directDownloadLimit) {
        // Direct native HTTP attachment download (Content-Disposition: attachment) — works reliably
        // in sandboxed preview iframes without JS heap copies or blob URL revocation races.
        setReadyBundle({
          href: staged.downloadUrl,
          filename,
          byteLength: totalBytes,
          isBlob: false,
        });
        triggerBrowserDownload(staged.downloadUrl, filename);
      } else {
        const parts: ArrayBuffer[] = [];
        let offset = 0;
        while (offset < totalBytes) {
          const end = Math.min(offset + chunkSize - 1, totalBytes - 1);
          setDownloadProgress(
            `Downloading ZIP (${formatBytes(offset)} / ${formatBytes(totalBytes)})…`
          );
          const chunkRes = await fetch(staged.downloadUrl, {
            headers: { Range: `bytes=${offset}-${end}` },
          });
          if (!chunkRes.ok && chunkRes.status !== 206) {
            const errBody = await chunkRes.json().catch(() => ({}));
            throw new Error(errBody.error || `HTTP ${chunkRes.status}`);
          }
          const buf = await chunkRes.arrayBuffer();
          parts.push(buf);
          offset = end + 1;
        }
        const blob = new Blob(parts, { type: 'application/zip' });
        const blobUrl = URL.createObjectURL(blob);
        setReadyBundle({
          href: blobUrl,
          filename,
          byteLength: totalBytes,
          isBlob: true,
        });
        triggerBrowserDownload(blobUrl, filename);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : String(err));
    } finally {
      setIsDownloading(false);
      setDownloadProgress(null);
    }
  };

  const handleRunCanonValidate = async () => {
    setIsCheckingCanon(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/v1/editorial/canon-validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language: selectedLangs[0] || 'en',
          size,
          seed: Number.isFinite(seed) ? Math.trunc(seed) : 42,
          volumeNumber,
          validateManuscript: true,
        }),
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error || `HTTP ${res.status}`);
      setCanonStatus({
        ok: Boolean(body.ok),
        checkedCharacters: body.report?.checkedCharacters ?? 0,
        checkedEvents: body.report?.checkedEvents ?? 0,
        auditedManuscriptChapters: body.report?.auditedManuscriptChapters ?? 0,
        errorCount: body.report?.errorCount ?? 0,
        warningCount: body.report?.warningCount ?? 0,
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : String(err));
    } finally {
      setIsCheckingCanon(false);
    }
  };

  const activeBook = books[activeBookIdx] ?? null;
  const activeManifestJson = useMemo(
    () => (activeBook ? JSON.stringify(activeBook.manifest, null, 2) : ''),
    [activeBook]
  );

  const handleCopyJson = async () => {
    if (!activeManifestJson) return;
    try {
      await navigator.clipboard.writeText(activeManifestJson);
      setCopiedJson(true);
      setTimeout(() => setCopiedJson(false), 1800);
    } catch {
      setCopiedJson(false);
    }
  };

  const handleDownloadManifestJson = () => {
    if (!activeBook) return;
    const blob = new Blob([activeManifestJson + '\n'], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeBook.slug}-manifest.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  };

  return (
    <div className="vh-shell">
      <header className="vh-header">
        <div className="vh-brand">
          <h1 className="vh-lockup">
            <BeukMark />
            <span className="vh-lockup-text">
              <span className="vh-word">Beuk</span> <span className="vh-sub">Valhalla</span>
            </span>
          </h1>
          <p>
            Deterministic test-corpus generator for Beuk — 58 languages, 7 formats, ground-truth{' '}
            <span className="vh-mono">manifest.json</span>, local-only (127.0.0.1).
          </p>
        </div>
        <div className="vh-header-actions">
          <button
            type="button"
            className="vh-btn vh-btn-sm"
            onClick={handleRunCanonValidate}
            disabled={isCheckingCanon}
          >
            {isCheckingCanon ? 'Checking Canon…' : 'Run Canon Self-Check'}
          </button>
          <a className="vh-btn vh-btn-sm" href="/api/v1/openapi.json" target="_blank" rel="noreferrer">
            OpenAPI JSON
          </a>
          <button
            type="button"
            className="vh-btn vh-btn-sm vh-theme-toggle"
            aria-label="Toggle Paper / Candlelight theme"
            onClick={toggleTheme}
          >
            {theme === 'candlelight' ? 'Paper' : 'Candlelight'}
          </button>
        </div>
      </header>

      <main className="vh-main">
        <aside className="vh-panel">
          <h2 className="vh-section-title">1. Corpus Configuration</h2>

          <div className="vh-field">
            <label className="vh-label">Generation Mode</label>
            <div className="vh-seg">
              <button
                type="button"
                className={!isSaneMode ? 'active' : ''}
                onClick={() => {
                  setMode('stress');
                  setReadyBundle(null);
                }}
              >
                Stress Test
              </button>
              <button
                type="button"
                className={isSaneMode ? 'active' : ''}
                onClick={() => {
                  setMode('sane');
                  setReadyBundle(null);
                }}
              >
                Sane Story
              </button>
            </div>
            {isSaneMode && (
              <div className="vh-notice" style={{ marginTop: 8, padding: '8px 10px', fontSize: 12 }}>
                Clean literary story in each selected language — original characters, dialogue, and
                plot arc, headers &amp; footers preserved, zero seeded bugs, traps, or stress-test
                artifacts.
              </div>
            )}
          </div>

          <div className="vh-field">
            <label className="vh-label">
              Languages ({selectedLangs.length} selected of {languages.length || 58})
            </label>
            <div className="vh-presets">
              <button
                type="button"
                className="vh-btn vh-btn-sm"
                onClick={() => setSelectedLangs(['en', 'ar', 'hi', 'ja'])}
              >
                Sample (4)
              </button>
              <button
                type="button"
                className="vh-btn vh-btn-sm"
                onClick={() => setSelectedLangs(['ar', 'he', 'fa', 'ur'])}
              >
                RTL (4)
              </button>
              <button
                type="button"
                className="vh-btn vh-btn-sm"
                onClick={() => setSelectedLangs(['hi', 'bn', 'ta', 'ml', 'th', 'vi'])}
              >
                Complex Scripts (6)
              </button>
              <button
                type="button"
                className="vh-btn vh-btn-sm"
                onClick={() => setSelectedLangs(['en'])}
              >
                EN Only
              </button>
              <button
                type="button"
                className="vh-btn vh-btn-sm"
                onClick={() => setSelectedLangs([])}
              >
                Clear
              </button>
            </div>
            <input
              type="text"
              className="vh-input"
              placeholder="Filter by code, name, BCP-47, or script…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ marginBottom: 8 }}
            />
            <div className="vh-lang-list">
              {[
                { title: `European (${groupedLanguages.european.length})`, items: groupedLanguages.european },
                { title: `Indian Scheduled (${groupedLanguages.indian.length})`, items: groupedLanguages.indian },
                { title: `Asian & Middle Eastern (${groupedLanguages.asianMe.length})`, items: groupedLanguages.asianMe },
              ].map((group) =>
                group.items.length > 0 ? (
                  <div key={group.title}>
                    <div className="vh-lang-group-label">{group.title}</div>
                    {group.items.map((lang) => (
                      <label key={lang.code} className="vh-check-item">
                        <input
                          type="checkbox"
                          checked={selectedLangs.includes(lang.code)}
                          onChange={() => toggleLanguage(lang.code)}
                        />
                        <span className="vh-mono" style={{ minWidth: 42, fontWeight: 600 }}>
                          {lang.code}
                        </span>
                        <span>
                          {lang.englishLabel}{' '}
                          <span className="vh-muted">
                            ({lang.bcp47} · {lang.direction.toUpperCase()})
                          </span>
                        </span>
                      </label>
                    ))}
                  </div>
                ) : null
              )}
            </div>
          </div>

          {!isSaneMode && (
            <div className="vh-field">
              <label className="vh-label" htmlFor="vh-producer">
                Producer Profile (Wild Dialect)
              </label>
              <select
                id="vh-producer"
                className="vh-select"
                value={producer}
                onChange={(e) => setProducer(e.target.value as ProducerId)}
              >
                {producerProfiles.length > 0 ? (
                  producerProfiles.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.id} — {p.label}
                    </option>
                  ))
                ) : (
                  <>
                    <option value="reference">reference — Valhalla Reference (v1.1.0 Baseline)</option>
                    <option value="pages-observed">pages-observed — Observed 2026-12-08 DOCX</option>
                  </>
                )}
              </select>
              {activeProducerProfile && (
                <div className="vh-muted" style={{ fontSize: 12, marginTop: 6 }}>
                  <span className="vh-mono">[{activeProducerProfile.verifiedStatus}]</span>{' '}
                  {activeProducerProfile.summary}
                </div>
              )}
            </div>
          )}

          {!isSaneMode && trapDefs.length > 0 && (
            <div className="vh-field">
              <label className="vh-label">
                Structural Traps ({selectedTraps.length} active)
              </label>
              <div className="vh-lang-list" style={{ maxHeight: 170 }}>
                {trapDefs.map((trap) => {
                  const disabledByExclusive = isSeededMoleActive && trap.id !== 'seeded-mole';
                  return (
                    <label
                      key={trap.id}
                      className={`vh-check-item${disabledByExclusive ? ' is-disabled' : ''}`}
                      title={trap.whyItExists}
                      aria-disabled={disabledByExclusive || undefined}
                    >
                      <input
                        type="checkbox"
                        checked={selectedTraps.includes(trap.id)}
                        disabled={disabledByExclusive}
                        onChange={() => toggleTrap(trap.id)}
                      />
                      <span className="vh-mono" style={{ fontSize: 12 }}>
                        {trap.id}
                      </span>
                      {trap.exclusive && (
                        <span className="vh-muted" style={{ fontSize: 11 }}>
                          (exclusive)
                        </span>
                      )}
                      {trap.verificationStatus === 'unverified' && (
                        <span className="vh-muted" style={{ fontSize: 11 }}>
                          (UNVERIFIED)
                        </span>
                      )}
                    </label>
                  );
                })}
              </div>

              {isLegacyFontActive && (
                <div
                  className="vh-notice"
                  style={{ marginTop: 10, padding: '10px 12px', fontSize: 12.5 }}
                >
                  <div style={{ fontWeight: 600, marginBottom: 8 }}>
                    Legacy Font Encoding Settings{' '}
                    <span className="vh-mono">[UNVERIFIED]</span>
                  </div>
                  <div className="vh-grid-2" style={{ gap: 8, marginBottom: 8 }}>
                    <div>
                      <label className="vh-label" htmlFor="vh-lf-family">
                        Font Family
                      </label>
                      <select
                        id="vh-lf-family"
                        className="vh-select"
                        value={legacyFontFamily}
                        onChange={(e) => setLegacyFontFamily(e.target.value as LegacyFontFamily)}
                      >
                        <option value="shreelipi">Shree-Lipi (Devanagari)</option>
                      </select>
                    </div>
                    <div>
                      <label className="vh-label" htmlFor="vh-lf-version">
                        Table Version
                      </label>
                      <select
                        id="vh-lf-version"
                        className="vh-select"
                        value={legacyFontVersion}
                        onChange={(e) =>
                          handleLegacyVersionChange(e.target.value as LegacyFontVersion)
                        }
                      >
                        <option value="7">7 — Shree-Lipi 7 (SHREE-DEV7-*)</option>
                        <option value="4-6">4-6 — Shree-Lipi 4–6 (separate table)</option>
                      </select>
                    </div>
                  </div>
                  <div className="vh-grid-2" style={{ gap: 8, marginBottom: 8 }}>
                    <div>
                      <label className="vh-label" htmlFor="vh-lf-name">
                        Font Face
                      </label>
                      <select
                        id="vh-lf-name"
                        className="vh-select vh-mono"
                        value={legacyFontName}
                        onChange={(e) => setLegacyFontName(e.target.value)}
                      >
                        {(
                          activeLegacyFontEntry?.sisterFonts ??
                          (legacyFontVersion === '4-6'
                            ? ['SHREE-DEV-0708', 'SHREE-DEV-0714']
                            : ['SHREE-DEV7-0714', 'SHREE-DEV7-0708', 'SHREE-DEV7-0709', 'SHREE-DEV7-0712'])
                        ).map((face) => (
                          <option key={face} value={face}>
                            {face}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="vh-label" htmlFor="vh-lf-lang">
                        Language
                      </label>
                      <select
                        id="vh-lf-lang"
                        className="vh-select"
                        value={legacyFontLanguage}
                        onChange={(e) =>
                          handleLegacyLanguageChange(e.target.value as ManuscriptLanguage)
                        }
                      >
                        {DEVANAGARI_LANGUAGES.map((code) => {
                          const match = languages.find((l) => l.code === code);
                          return (
                            <option key={code} value={code}>
                              {code} — {match ? match.englishLabel : code.toUpperCase()}
                            </option>
                          );
                        })}
                      </select>
                    </div>
                  </div>
                  <div className="vh-muted" style={{ fontSize: 11.5, lineHeight: 1.45 }}>
                    {activeLegacyFontEntry?.verificationNote ??
                      'UNVERIFIED synthetic encoder. Shree-Lipi 7 and Shree-Lipi 4–6 use separate tables and stay marked UNVERIFIED until calibrated against a real specimen.'}
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="vh-field">
            <label className="vh-label">Size</label>
            <div className="vh-seg">
              <button
                type="button"
                className={size === 'small' ? 'active' : ''}
                onClick={() => {
                  setSize('small');
                  setReadyBundle(null);
                }}
              >
                {isSaneMode
                  ? 'small (~4.5k words · 6 ch)'
                  : isSeededMoleActive
                    ? 'small (~52.5k verbatim)'
                    : 'small (3k–5k words)'}
              </button>
              <button
                type="button"
                className={size === 'full' ? 'active' : ''}
                onClick={() => {
                  setSize('full');
                  setReadyBundle(null);
                }}
              >
                {isSaneMode
                  ? 'full (~52k words · 12 ch)'
                  : isSeededMoleActive
                    ? 'full (~120k expanded)'
                    : 'full (~55k words)'}
              </button>
            </div>
          </div>

          <div className={`vh-field${isSaneMode ? '' : ' vh-grid-2'}`}>
            <div>
              <label className="vh-label" htmlFor="vh-seed">
                Seed
              </label>
              <input
                id="vh-seed"
                type="number"
                className="vh-input vh-mono"
                value={seed}
                onChange={(e) => setSeed(Number(e.target.value))}
              />
            </div>
            {!isSaneMode && (
              <div>
                <label className="vh-label" htmlFor="vh-volume">
                  Canon Volume
                </label>
                <select
                  id="vh-volume"
                  className="vh-select"
                  value={volumeNumber}
                  onChange={(e) => setVolumeNumber(Number(e.target.value) as SeriesVolumeNumber)}
                >
                  <option value={1}>Volume I (Oct–Nov 1962)</option>
                  <option value={2}>Volume II (Nov–Dec 1962)</option>
                  <option value={3}>Volume III (Jan–Feb 1963)</option>
                </select>
              </div>
            )}
          </div>

          <div className="vh-field">
            <label className="vh-label">Output Formats</label>
            <div className="vh-grid-3">
              {ALL_FORMATS.map((fmt) => (
                <label key={fmt} className="vh-check-item">
                  <input
                    type="checkbox"
                    checked={formats[fmt]}
                    onChange={(e) =>
                      setFormats((prev) => ({ ...prev, [fmt]: e.target.checked }))
                    }
                  />
                  <span className="vh-mono">.{fmt}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="vh-field">
            <label className="vh-label">
              {isSaneMode ? 'Book Layout Options' : 'Manuscript Features'}
            </label>
            <div className="vh-grid-2">
              {(isSaneMode
                ? [
                    ['includeRunningHeaders', 'Running headers & footers'],
                    ['includeDropCaps', 'Drop caps'],
                  ]
                : [
                    ['includeFootnotes', 'Footnotes'],
                    ['includeNestedTables', 'Nested tables'],
                    ['includeDeepBullets', 'Custom-mark lists'],
                    ['includeEmbeddedPlates', 'Archival plate(s)'],
                    ['includeScholarlyApparatus', 'Display equations'],
                    ['includeUnicodeEdgeCases', 'Bidi & NFC/NFD'],
                    ['includeDropCaps', 'Drop caps'],
                    ['includeRunningHeaders', 'Running headers'],
                  ]
              ).map(([key, label]) => (
                <label key={key} className="vh-check-item">
                  <input
                    type="checkbox"
                    checked={features[key as keyof typeof features]}
                    onChange={(e) =>
                      setFeatures((prev) => ({
                        ...prev,
                        [key]: e.target.checked,
                      }))
                    }
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="vh-actions">
            <button
              type="button"
              className="vh-btn vh-btn-primary"
              onClick={handleGenerateManifests}
              disabled={isGenerating || isDownloading}
            >
              {isGenerating ? 'Generating Corpus & Manifest…' : 'Generate & Inspect Manifest'}
            </button>
            <button
              type="button"
              className="vh-btn"
              onClick={handleDownloadZip}
              disabled={isGenerating || isDownloading}
            >
              {isDownloading
                ? downloadProgress || 'Packaging Deterministic ZIP…'
                : 'Download Deterministic Bundle (.zip)'}
            </button>
          </div>

          {errorMsg && (
            <div className="vh-notice err" style={{ marginTop: 10 }}>
              {errorMsg}
            </div>
          )}

          {readyBundle && (
            <div className="vh-notice ok" style={{ marginTop: 10 }}>
              <div style={{ marginBottom: 6 }}>
                <strong>Bundle ready</strong> ({formatBytes(readyBundle.byteLength)}):{' '}
                <span className="vh-mono" style={{ wordBreak: 'break-all' }}>
                  {readyBundle.filename}
                </span>
              </div>
              <a
                className="vh-btn vh-btn-primary vh-btn-sm"
                href={readyBundle.href}
                download={readyBundle.filename}
                style={{ display: 'inline-block', textDecoration: 'none' }}
              >
                Save ZIP ({formatBytes(readyBundle.byteLength)})
              </a>
            </div>
          )}

          <div className="vh-cli-box">
            <div className="vh-muted" style={{ marginBottom: 3 }}>
              Equivalent CLI command:
            </div>
            {cliCommand}
          </div>
        </aside>

        <section>
          {errorMsg && (
            <div className="vh-notice err" style={{ marginBottom: 14 }}>
              {errorMsg}
            </div>
          )}

          {canonStatus && (
            <div
              className={`vh-notice ${canonStatus.ok ? 'ok' : 'err'}`}
              style={{ marginBottom: 14 }}
            >
              Canon self-check ({canonStatus.ok ? 'PASS' : 'FAIL'}): audited{' '}
              {canonStatus.checkedCharacters} characters, {canonStatus.checkedEvents} timeline events,
              and {canonStatus.auditedManuscriptChapters} manuscript chapters —{' '}
              {canonStatus.errorCount} errors, {canonStatus.warningCount} warnings.
            </div>
          )}

          {!activeBook ? (
            <div className="vh-panel">
              <h2 className="vh-section-title">2. Ground-Truth Manifest Inspector</h2>
              <p className="vh-muted" style={{ margin: '0 0 10px' }}>
                Select languages, size (<span className="vh-mono">small</span> or{' '}
                <span className="vh-mono">full</span>), seed, and features on the left, then click{' '}
                <strong>Generate &amp; Inspect Manifest</strong> to view section counts, footnotes,
                nested tables, lists, images, emphasis runs, format limitations, and SHA-256 hashes.
              </p>
              <p className="vh-muted" style={{ margin: 0, fontSize: 12.5 }}>
                All generated text is machine-written test prose with fictional ISBNs flagged in{' '}
                <span className="vh-mono">manifest.json</span>. Identical inputs always produce
                byte-identical output files.
              </p>
            </div>
          ) : (
            <div className="vh-panel">
              <div className="vh-book-bar">
                <div>
                  <h2 className="vh-section-title" style={{ marginBottom: 4 }}>
                    2. Manifest Truth — {activeBook.manifest.title}
                  </h2>
                  <div className="vh-muted" style={{ fontSize: 12.5 }}>
                    <span className="vh-mono">{activeBook.manifestId}</span> ·{' '}
                    {activeBook.manifest.mode === 'sane' && (
                      <>
                        mode=<span className="vh-mono">sane</span>
                        {activeBook.manifest.storySource && (
                          <>
                            {' '}
                            (<span className="vh-mono">{activeBook.manifest.storySource}</span>)
                          </>
                        )}{' '}
                        ·{' '}
                      </>
                    )}
                    producer=<span className="vh-mono">{activeBook.manifest.producer}</span> ·{' '}
                    {activeBook.manifest.bcp47} ({activeBook.manifest.direction.toUpperCase()}) ·
                    seed={activeBook.manifest.seed} · size={activeBook.manifest.size} ·{' '}
                    {formatBytes(activeBook.totalBytes)} total
                  </div>
                </div>

                {books.length > 1 && (
                  <div className="vh-row">
                    {books.map((b, idx) => (
                      <button
                        key={b.manifestId}
                        type="button"
                        className={`vh-btn vh-btn-sm ${idx === activeBookIdx ? 'vh-btn-primary' : ''}`}
                        onClick={() => {
                          setActiveBookIdx(idx);
                          setExpandedSectionId(null);
                        }}
                      >
                        {b.manifest.languages[0]}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="vh-kpis">
                <div className="vh-kpi">
                  <div className="vh-kpi-label">Words (UAX #29)</div>
                  <div className="vh-kpi-value">{activeBook.manifest.totals.words.toLocaleString()}</div>
                </div>
                <div className="vh-kpi">
                  <div className="vh-kpi-label">Characters</div>
                  <div className="vh-kpi-value">{activeBook.manifest.totals.characters.toLocaleString()}</div>
                </div>
                <div className="vh-kpi">
                  <div className="vh-kpi-label">Sections</div>
                  <div className="vh-kpi-value">{activeBook.manifest.totals.sections}</div>
                </div>
                <div className="vh-kpi">
                  <div className="vh-kpi-label">Footnotes</div>
                  <div className="vh-kpi-value">{activeBook.manifest.totals.footnotes}</div>
                </div>
                <div className="vh-kpi">
                  <div className="vh-kpi-label">Tables / Nested</div>
                  <div className="vh-kpi-value">
                    {activeBook.manifest.totals.tables} / {activeBook.manifest.totals.nestedTables}
                  </div>
                </div>
                <div className="vh-kpi">
                  <div className="vh-kpi-label">Lists / Items</div>
                  <div className="vh-kpi-value">
                    {activeBook.manifest.totals.lists} / {activeBook.manifest.totals.listItems}
                  </div>
                </div>
                <div className="vh-kpi">
                  <div className="vh-kpi-label">Images / Eqns</div>
                  <div className="vh-kpi-value">
                    {activeBook.manifest.totals.images} / {activeBook.manifest.totals.equations}
                  </div>
                </div>
                <div className="vh-kpi">
                  <div className="vh-kpi-label">Emphasis Runs</div>
                  <div className="vh-kpi-value">{activeBook.manifest.totals.emphasisRuns}</div>
                </div>
              </div>

              <div className="vh-tabs">
                <button
                  type="button"
                  className={`vh-tab ${activeTab === 'overview' ? 'active' : ''}`}
                  onClick={() => setActiveTab('overview')}
                >
                  Files &amp; SHA-256 ({activeBook.manifest.files.length})
                </button>
                <button
                  type="button"
                  className={`vh-tab ${activeTab === 'structure' ? 'active' : ''}`}
                  onClick={() => setActiveTab('structure')}
                >
                  Structure Truth ({activeBook.manifest.expectedSections.length})
                </button>
                <button
                  type="button"
                  className={`vh-tab ${activeTab === 'sections' ? 'active' : ''}`}
                  onClick={() => setActiveTab('sections')}
                >
                  Sections &amp; Canonical Text ({activeBook.manifest.sections.length})
                </button>
                <button
                  type="button"
                  className={`vh-tab ${activeTab === 'limitations' ? 'active' : ''}`}
                  onClick={() => setActiveTab('limitations')}
                >
                  Format Limitations
                </button>
                <button
                  type="button"
                  className={`vh-tab ${activeTab === 'json' ? 'active' : ''}`}
                  onClick={() => setActiveTab('json')}
                >
                  Raw manifest.json
                </button>
              </div>

              {activeTab === 'overview' && (
                <div>
                  <div className="vh-table-wrap">
                    <table className="vh-table">
                      <thead>
                        <tr>
                          <th>File</th>
                          <th>Format</th>
                          <th className="vh-num">Bytes</th>
                          <th>SHA-256</th>
                        </tr>
                      </thead>
                      <tbody>
                        {activeBook.manifest.files.map((f) => (
                          <tr key={f.filename}>
                            <td className="vh-mono">{f.filename}</td>
                            <td className="vh-mono">{f.format}</td>
                            <td className="vh-num">{f.byteLength.toLocaleString()}</td>
                            <td className="vh-mono" style={{ wordBreak: 'break-all' }}>
                              {f.sha256}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="vh-notice" style={{ marginTop: 12 }}>
                    <strong>Origin &amp; ISBN Disclosure:</strong>{' '}
                    <span className="vh-mono">{activeBook.manifest.contentOrigin}</span> · ISBN{' '}
                    <span className="vh-mono">{activeBook.manifest.isbn}</span> (
                    <span className="vh-mono">isFictionalIsbn: {String(activeBook.manifest.isFictionalIsbn)}</span>
                    ) · Scripts: {activeBook.manifest.scripts.join(', ')} · Normalization specimens:{' '}
                    {activeBook.manifest.normalizationSpecimens.length}.
                  </div>
                </div>
              )}

              {activeTab === 'structure' && (
                <div>
                  <div className="vh-notice" style={{ marginBottom: 12 }}>
                    <strong>Producer:</strong>{' '}
                    <span className="vh-mono">{activeBook.manifest.producer}</span> ·{' '}
                    <strong>Expected chapters:</strong>{' '}
                    <span className="vh-mono">{activeBook.manifest.expectedChapterCount}</span> ·{' '}
                    <strong>Behaviour:</strong>{' '}
                    <span className="vh-mono">{activeBook.manifest.expectedBehaviour}</span> ·{' '}
                    <strong>Signals:</strong>{' '}
                    <span className="vh-mono">{activeBook.manifest.structureSignals.join(', ')}</span>
                    {activeBook.manifest.traps.length > 0 && (
                      <>
                        {' '}
                        · <strong>Traps:</strong>{' '}
                        <span className="vh-mono">{activeBook.manifest.traps.join(', ')}</span>
                      </>
                    )}
                  </div>
                  {activeBook.manifest.legacyFontEncoding && (
                    <div className="vh-notice" style={{ marginBottom: 12 }}>
                      <div>
                        <strong>Legacy Font Encoding:</strong>{' '}
                        <span className="vh-mono">
                          {activeBook.manifest.legacyFontEncoding.fontName}
                        </span>{' '}
                        (table{' '}
                        <span className="vh-mono">
                          {activeBook.manifest.legacyFontEncoding.tableId}
                        </span>
                        , version{' '}
                        <span className="vh-mono">
                          {activeBook.manifest.legacyFontEncoding.version}
                        </span>
                        ,{' '}
                        <span className="vh-mono">
                          {activeBook.manifest.legacyFontEncoding.verificationStatus.toUpperCase()}
                        </span>
                        ) ·{' '}
                        {activeBook.manifest.legacyFontEncoding.encodedDevanagariCodePoints.toLocaleString()}{' '}
                        Devanagari code points encoded in artifacts (manifest stays Unicode NFC).
                      </div>
                      <div className="vh-muted" style={{ fontSize: 12, marginTop: 4 }}>
                        {activeBook.manifest.legacyFontEncoding.verificationNote}
                      </div>
                      {activeBook.manifest.legacyFontEncoding.samplePairs.length > 0 && (
                        <div className="vh-mono" style={{ fontSize: 12, marginTop: 6 }}>
                          Samples:{' '}
                          {activeBook.manifest.legacyFontEncoding.samplePairs
                            .map((p) => `${p.unicode} → ${p.encoded}`)
                            .join('  |  ')}
                        </div>
                      )}
                    </div>
                  )}
                  <div className="vh-table-wrap">
                    <table className="vh-table">
                      <thead>
                        <tr>
                          <th>#</th>
                          <th>Division</th>
                          <th>Beuk Type</th>
                          <th>Title</th>
                        </tr>
                      </thead>
                      <tbody>
                        {activeBook.manifest.expectedSections.map((sec, idx) => (
                          <tr key={`${sec.kind}-${sec.type}-${idx}`}>
                            <td className="vh-mono">{idx + 1}</td>
                            <td className="vh-mono">{sec.kind}</td>
                            <td className="vh-mono">{sec.type}</td>
                            <td>{sec.title}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeTab === 'sections' && (
                <div>
                  <div className="vh-table-wrap">
                    <table className="vh-table">
                      <thead>
                        <tr>
                          <th>Section ID</th>
                          <th>Kind</th>
                          <th>Heading</th>
                          <th className="vh-num">Words</th>
                          <th className="vh-num">Chars</th>
                          <th className="vh-num">Paras</th>
                          <th>Text</th>
                        </tr>
                      </thead>
                      <tbody>
                        {activeBook.manifest.sections.map((sec) => (
                          <React.Fragment key={sec.id}>
                            <tr>
                              <td className="vh-mono">{sec.id}</td>
                              <td className="vh-mono">{sec.kind}</td>
                              <td>{sec.heading}</td>
                              <td className="vh-num">{sec.counts.words}</td>
                              <td className="vh-num">{sec.counts.characters}</td>
                              <td className="vh-num">{sec.counts.paragraphs}</td>
                              <td>
                                <button
                                  type="button"
                                  className="vh-btn vh-btn-sm"
                                  onClick={() =>
                                    setExpandedSectionId((cur) => (cur === sec.id ? null : sec.id))
                                  }
                                >
                                  {expandedSectionId === sec.id ? 'Hide' : 'View NFC'}
                                </button>
                              </td>
                            </tr>
                            {expandedSectionId === sec.id && (
                              <tr>
                                <td colSpan={7}>
                                  <div
                                    className="vh-plain-preview"
                                    dir={activeBook.manifest.direction}
                                  >
                                    {sec.canonicalPlainText}
                                  </div>
                                </td>
                              </tr>
                            )}
                          </React.Fragment>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeTab === 'limitations' && (
                <div className="vh-table-wrap">
                  <table className="vh-table">
                    <thead>
                      <tr>
                        <th>Format</th>
                        <th>Cannot Carry</th>
                        <th>Notes</th>
                      </tr>
                    </thead>
                    <tbody>
                      {Object.values(activeBook.manifest.formatLimitations).map((lim) => (
                        <tr key={lim.format}>
                          <td className="vh-mono" style={{ fontWeight: 700 }}>
                            .{lim.format}
                          </td>
                          <td className="vh-mono">{lim.cannotCarry.join(', ')}</td>
                          <td>{lim.notes}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {activeTab === 'json' && (
                <div>
                  <div className="vh-row" style={{ marginBottom: 10 }}>
                    <button type="button" className="vh-btn vh-btn-sm" onClick={handleCopyJson}>
                      {copiedJson ? 'Copied' : 'Copy JSON'}
                    </button>
                    <button
                      type="button"
                      className="vh-btn vh-btn-sm"
                      onClick={handleDownloadManifestJson}
                    >
                      Download manifest.json
                    </button>
                    <a
                      className="vh-btn vh-btn-sm"
                      href={activeBook.manifestUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Open {activeBook.manifestUrl}
                    </a>
                  </div>
                  <pre className="vh-code-block">{activeManifestJson}</pre>
                </div>
              )}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
