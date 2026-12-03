import { useCallback, useEffect, useMemo, useState } from 'react';
import { AuthGate } from './components/AuthGate';
import { ChronologyTimelineView } from './components/ChronologyTimelineView';
import { ConfigRail } from './components/ConfigRail';
import { ContinuityAuditView } from './components/ContinuityAuditView';
import { CoverageMatrix } from './components/CoverageMatrix';
import { EReaderStudioView } from './components/EReaderStudioView';
import { ExportStatusBar } from './components/ExportStatusBar';
import { PreviewWorkspace } from './components/PreviewWorkspace';
import { SaasApiPortalView } from './components/SaasApiPortalView';
import { SeriesContinuityView } from './components/SeriesContinuityView';
import { SourceInspector } from './components/SourceInspector';
import { TopBar, WorkspaceView } from './components/TopBar';
import {
  DEFAULT_FEATURE_FLAGS,
  DEFAULT_LLM_PROVIDERS,
  fetchFeatureFlags,
  fetchLlmProviders,
  type FeatureFlagsResponse,
  type LlmProvidersResponse,
} from './lib/apiClient';
import {
  exportMultiFormatZipSuite,
  exportSeriesBoxSetZip,
  exportSingleFormat,
} from './engine/bundleExporter';
import { DEFAULT_CANON_MD } from './engine/canonSource';
import {
  type ImportedDocumentMeta,
  type ImportedManuscriptResult,
} from './engine/documentImporter';
import { buildManuscript, DEFAULT_CONFIG } from './engine/manuscriptBuilder';
import {
  getInitialArchivalPlates,
  loadFullResArchivalPlates,
} from './engine/plateSynthesizer';
import { getVolumeInfo } from './engine/seriesData';
import {
  ExportFormatId,
  ExportProgress,
  GeometricPlate,
  InspectorFormatId,
  ManuscriptDocument,
  SeriesVolumeNumber,
  StressTestConfig,
} from './types/manuscript';

export default function App() {
  const [config, setConfig] = useState<StressTestConfig>(DEFAULT_CONFIG);
  const [activeView, setActiveView] = useState<WorkspaceView>('preview');
  const [activeChapterId, setActiveChapterId] = useState<string>('ch-01');
  const [inspectorFormat, setInspectorFormat] = useState<InspectorFormatId>('rtf');
  const [highlightBlockId, setHighlightBlockId] = useState<string | null>(null);
  const [canonMarkdown, setCanonMarkdown] = useState<string>(DEFAULT_CANON_MD);
  const [importedDoc, setImportedDoc] = useState<ManuscriptDocument | null>(null);
  const [importedMeta, setImportedMeta] = useState<ImportedDocumentMeta | null>(null);
  const [exportProgress, setExportProgress] = useState<ExportProgress>({
    status: 'idle',
    stageLabel: '',
    percent: 0,
  });

  // PUBLIC-HOOK: feature-flags — Fetch runtime flags once at startup so features can be toggled without a frontend rebuild.
  const [features, setFeatures] = useState<FeatureFlagsResponse>(DEFAULT_FEATURE_FLAGS);
  const [llmStatus, setLlmStatus] = useState<LlmProvidersResponse>(DEFAULT_LLM_PROVIDERS);

  const refreshLlmStatus = useCallback(() => {
    void fetchLlmProviders().then((loadedProviders) => {
      setLlmStatus(loadedProviders);
    });
  }, []);

  // Render immediately with static archival JPEG URLs, then hydrate full-res raw bytes for exports
  const [plates, setPlates] = useState<GeometricPlate[]>(() => getInitialArchivalPlates());

  useEffect(() => {
    let mounted = true;
    void loadFullResArchivalPlates().then((loaded) => {
      if (mounted) setPlates(loaded);
    });
    void fetchFeatureFlags().then((loadedFlags) => {
      if (mounted) setFeatures(loadedFlags);
    });
    void fetchLlmProviders().then((loadedProviders) => {
      if (mounted) setLlmStatus(loadedProviders);
    });
    return () => {
      mounted = false;
    };
  }, []);

  // Build unified 50,000+ word semantic manuscript AST for the active series volume
  const builtInDoc = useMemo(() => buildManuscript(config, plates), [config, plates]);
  const doc = importedDoc ?? builtInDoc;

  const activeSection = useMemo(
    () => doc.sections.find((s) => s.id === activeChapterId) || doc.sections[0],
    [doc.sections, activeChapterId]
  );

  const isExporting = exportProgress.status === 'compiling';

  const handleImportManuscript = (result: ImportedManuscriptResult) => {
    setImportedDoc(result.document);
    setImportedMeta(result.meta);
    setActiveChapterId(result.document.sections[0]?.id || 'ch-01');
    setHighlightBlockId(null);
  };

  const handleClearImportedManuscript = () => {
    setImportedDoc(null);
    setImportedMeta(null);
    setActiveChapterId('ch-01');
    setHighlightBlockId(null);
  };

  const handleDownloadSuite = () => {
    if (isExporting) return;
    if (importedDoc) {
      void exportMultiFormatZipSuite(importedDoc, setExportProgress);
      return;
    }
    if (config.boxSetVolumes.length > 1) {
      void exportSeriesBoxSetZip(
        config,
        config.boxSetVolumes,
        plates,
        setExportProgress,
        canonMarkdown
      );
    } else {
      const targetVol = config.boxSetVolumes[0] || config.volumeNumber;
      const targetDoc =
        targetVol === config.volumeNumber
          ? builtInDoc
          : buildManuscript({ ...config, volumeNumber: targetVol }, plates);
      void exportMultiFormatZipSuite(targetDoc, setExportProgress);
    }
  };

  const handleExportBoxSet = () => {
    if (isExporting) return;
    void exportSeriesBoxSetZip(
      config,
      config.boxSetVolumes,
      plates,
      setExportProgress,
      canonMarkdown
    );
  };

  const handleDownloadSingle = (format: ExportFormatId) => {
    if (isExporting) return;
    void exportSingleFormat(doc, format, setExportProgress);
  };

  const handleSelectChapter = (chapterId: string) => {
    setActiveChapterId(chapterId);
    setHighlightBlockId(null);
  };

  const handleJumpToPreview = (chapterId: string, blockId?: string) => {
    setActiveChapterId(chapterId);
    setHighlightBlockId(blockId || null);
    setActiveView('preview');
  };

  const handleJumpToVolumeChapter = (
    volume: SeriesVolumeNumber,
    chapterId: string,
    blockId?: string
  ) => {
    if (!importedDoc) {
      setConfig((prev) => (prev.volumeNumber === volume ? prev : { ...prev, volumeNumber: volume }));
    }
    setActiveChapterId(chapterId);
    setHighlightBlockId(blockId || null);
    setActiveView('preview');
  };

  const handleToggleBoxSetVolume = (volume: SeriesVolumeNumber) => {
    setConfig((prev) => {
      const exists = prev.boxSetVolumes.includes(volume);
      if (exists && prev.boxSetVolumes.length === 1) return prev;
      const next = exists
        ? prev.boxSetVolumes.filter((v) => v !== volume)
        : ([...prev.boxSetVolumes, volume].sort((a, b) => a - b) as SeriesVolumeNumber[]);
      return { ...prev, boxSetVolumes: next };
    });
  };

  const handleJumpToInspector = (chapterId: string, format: InspectorFormatId) => {
    setActiveChapterId(chapterId);
    setInspectorFormat(format);
    setActiveView('inspector');
  };

  const downloadLabel = importedMeta
    ? 'Download Imported (.zip)'
    : config.boxSetVolumes.length > 1
    ? `Download Box Set (${config.boxSetVolumes.length} Vols .zip)`
    : `Download Vol. ${getVolumeInfo(config.boxSetVolumes[0] || config.volumeNumber).roman} (.zip)`;

  return (
    <AuthGate publicMode={features.publicMode} authMode={features.authMode}>
      <div className="min-h-screen flex flex-col bg-[#F8F8F6] text-[#18181B]">
        <TopBar
          activeView={activeView}
          onSelectView={setActiveView}
          onDownloadSuite={handleDownloadSuite}
          downloadLabel={downloadLabel}
          isExporting={isExporting}
          llmStatus={llmStatus}
        />

        <div className="flex flex-1 min-h-0">
          <ConfigRail
            doc={doc}
            config={config}
            activeChapterId={activeSection.id}
            onChangeConfig={setConfig}
            onSelectChapter={handleSelectChapter}
            onOpenSeriesView={() => setActiveView('series')}
            onOpenTimelineView={() => setActiveView('timeline')}
            onOpenAuditView={() => setActiveView('audit')}
          />

          <main className="flex-1 flex min-w-0">
            {(activeView === 'preview' || activeView === 'parity') && (
              <PreviewWorkspace
                doc={doc}
                section={activeSection}
                mode={activeView}
                highlightBlockId={highlightBlockId}
                onSelectChapter={handleSelectChapter}
                onNavigateToTarget={handleJumpToPreview}
                onDownloadSingle={handleDownloadSingle}
                isExporting={isExporting}
                readAloudEnabled={features.readAloud}
                ttsCloudAvailable={features.ttsCloudAvailable}
              />
            )}

            {activeView === 'ereaders' && (
              <EReaderStudioView
                doc={doc}
                section={activeSection}
                onSelectChapter={handleSelectChapter}
                onDownloadSingle={handleDownloadSingle}
                isExporting={isExporting}
              />
            )}

          {activeView === 'series' && (
            <SeriesContinuityView
              config={config}
              language={config.language}
              onSelectVolume={(vol) => setConfig((prev) => ({ ...prev, volumeNumber: vol }))}
              onToggleBoxSetVolume={handleToggleBoxSetVolume}
              onJumpToVolumeChapter={handleJumpToVolumeChapter}
              onOpenTimeline={() => setActiveView('timeline')}
              onExportBoxSet={handleExportBoxSet}
              isExporting={isExporting}
            />
          )}

          {activeView === 'timeline' && (
            <ChronologyTimelineView
              language={config.language}
              doc={doc}
              canonMarkdown={canonMarkdown}
              onChangeCanonMarkdown={setCanonMarkdown}
              onJumpToVolumeChapter={handleJumpToVolumeChapter}
              onOpenAuditAgent={() => setActiveView('audit')}
            />
          )}

          {activeView === 'audit' && (
            <ContinuityAuditView
              doc={doc}
              activeSection={activeSection}
              baseConfig={config}
              canonMarkdown={canonMarkdown}
              onChangeCanonMarkdown={setCanonMarkdown}
              onJumpToVolumeChapter={handleJumpToVolumeChapter}
              onOpenPreview={() => setActiveView('preview')}
              importedMeta={importedMeta}
              onImportManuscript={handleImportManuscript}
              onClearImportedManuscript={handleClearImportedManuscript}
              llmStatus={llmStatus}
              onRefreshLlmStatus={refreshLlmStatus}
            />
          )}

          {activeView === 'saas' && (
            <SaasApiPortalView
              llmStatus={llmStatus}
              onRefreshLlmStatus={refreshLlmStatus}
              onOpenAuditAgent={() => setActiveView('audit')}
            />
          )}

          {activeView === 'matrix' && (
            <CoverageMatrix
              doc={doc}
              onJumpToPreview={handleJumpToPreview}
              onJumpToInspector={handleJumpToInspector}
            />
          )}

          {activeView === 'inspector' && (
            <SourceInspector
              doc={doc}
              section={activeSection}
              activeFormat={inspectorFormat}
              onChangeFormat={setInspectorFormat}
            />
          )}
        </main>
      </div>

        <ExportStatusBar
          progress={exportProgress}
          onDismiss={() => setExportProgress({ status: 'idle', stageLabel: '', percent: 0 })}
        />
      </div>
    </AuthGate>
  );
}
