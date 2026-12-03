import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Loader2,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume2,
  X,
} from 'lucide-react';
import { getLanguageOption } from '../engine/languagePacks';
import { ApiClientError, synthesizeTts } from '../lib/apiClient';
import {
  ChapterSection,
  ContentBlock,
  InlineRun,
  ManuscriptLanguage,
} from '../types/manuscript';
import { Tooltip } from './Tooltip';

type NarrationEngine = 'browser' | 'gemini';

interface ReadAloudBarProps {
  section: ChapterSection;
  language: ManuscriptLanguage;
  jumpToBlockId: string | null;
  ttsCloudAvailable?: boolean;
  onActiveBlockChange: (blockId: string | null) => void;
  onClose: () => void;
}

interface ReadableSegment {
  blockId: string;
  text: string;
  preview: string;
}

const VOICE_OPTIONS = [
  { id: 'Kore', label: 'Kore — Warm Editorial' },
  { id: 'Charon', label: 'Charon — Deep Archival' },
  { id: 'Zephyr', label: 'Zephyr — Crisp Documentary' },
  { id: 'Fenrir', label: 'Fenrir — Measured Thriller' },
  { id: 'Puck', label: 'Puck — Bright Narrative' },
] as const;

const SPEED_OPTIONS = [0.85, 1, 1.15, 1.3] as const;

function runsToPlainSpeech(runs: InlineRun[]): string {
  return runs
    .map((r) => r.text)
    .join('')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractReadableSegments(
  section: ChapterSection,
  language: ManuscriptLanguage
): ReadableSegment[] {
  const out: ReadableSegment[] = [];
  const joinSpace =
    language === 'ja' || language === 'zh' || language === 'zh-tw' || language === 'th' ? '' : ' ';

  for (const block of section.blocks) {
    let spoken = '';
    if (block.type === 'dropcap-paragraph') {
      spoken = `${block.leadIn}${joinSpace}${runsToPlainSpeech(block.runs)}`.trim();
    } else if (block.type === 'paragraph') {
      spoken = runsToPlainSpeech(block.runs);
    } else if (block.type === 'blockquote') {
      const body = runsToPlainSpeech(block.runs);
      spoken = block.attribution ? `${body} ${block.attribution}` : body;
    } else if (block.type === 'letter') {
      const paras = block.paragraphs.map(runsToPlainSpeech).join(' ');
      spoken = `${block.salutation} ${paras} ${block.signoff} ${block.signature}`.trim();
    } else if (block.type === 'subheading') {
      spoken = block.text.trim();
    }

    if (spoken.length > 0) {
      const clipped = spoken.length > 1400 ? spoken.slice(0, 1400) : spoken;
      out.push({
        blockId: block.id,
        text: clipped,
        preview: clipped.length > 76 ? `${clipped.slice(0, 76)}…` : clipped,
      });
    }
  }
  return out;
}

export function isReadableBlockType(type: ContentBlock['type']): boolean {
  return (
    type === 'dropcap-paragraph' ||
    type === 'paragraph' ||
    type === 'blockquote' ||
    type === 'letter' ||
    type === 'subheading'
  );
}

function base64WavToObjectUrl(base64: string, mimeType = 'audio/wav'): string {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const blob = new Blob([bytes], { type: mimeType });
  return URL.createObjectURL(blob);
}

function hasBrowserSpeech(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
}

export function ReadAloudBar({
  section,
  language,
  jumpToBlockId,
  ttsCloudAvailable = false,
  onActiveBlockChange,
  onClose,
}: ReadAloudBarProps) {
  const segments = useMemo(
    () => extractReadableSegments(section, language),
    [section, language]
  );

  // Default to Zero-AI Browser Speech whenever cloud TTS is unconfigured
  const [engine, setEngine] = useState<NarrationEngine>(ttsCloudAvailable ? 'gemini' : 'browser');
  const [voiceName, setVoiceName] = useState<string>('Kore');
  const [speed, setSpeed] = useState<number>(1);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isLoadingAudio, setIsLoadingAudio] = useState<boolean>(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const cacheRef = useRef<Map<string, string>>(new Map());
  const inflightRef = useRef<Map<string, Promise<string>>>(new Map());
  const playSessionRef = useRef<number>(0);

  const langOption = getLanguageOption(language);
  const browserSpeechSupported = hasBrowserSpeech();

  const stopAllPlayback = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
      audioRef.current.pause();
      audioRef.current.src = '';
      audioRef.current = null;
    }
    if (hasBrowserSpeech()) {
      window.speechSynthesis.cancel();
    }
  }, []);

  useEffect(() => {
    const cache = cacheRef.current;
    return () => {
      stopAllPlayback();
      onActiveBlockChange(null);
      cache.forEach((url) => URL.revokeObjectURL(url));
      cache.clear();
    };
  }, [stopAllPlayback, onActiveBlockChange]);

  useEffect(() => {
    playSessionRef.current += 1;
    stopAllPlayback();
    setIsPlaying(false);
    setIsLoadingAudio(false);
    setErrorMessage(null);
    setStatusNotice(null);
    setCurrentIndex(0);
    onActiveBlockChange(segments[0]?.blockId || null);
  }, [section.id, language, segments, stopAllPlayback, onActiveBlockChange]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = speed;
    }
  }, [speed]);

  const fetchAudioUrl = useCallback(
    async (segment: ReadableSegment, selectedVoice: string): Promise<string> => {
      const key = `${language}:${selectedVoice}:${segment.blockId}`;
      const cached = cacheRef.current.get(key);
      if (cached) return cached;

      const existing = inflightRef.current.get(key);
      if (existing) return existing;

      const promise = (async () => {
        const payload = await synthesizeTts({
          text: segment.text,
          voiceName: selectedVoice,
          language,
          style: langOption.ttsStyleHint,
        });

        const url = base64WavToObjectUrl(payload.audioBase64, payload.mimeType || 'audio/wav');
        cacheRef.current.set(key, url);
        return url;
      })().finally(() => {
        inflightRef.current.delete(key);
      });

      inflightRef.current.set(key, promise);
      return promise;
    },
    [language, langOption.ttsStyleHint]
  );

  const playWithBrowserSpeech = useCallback(
    (idx: number, session: number, onAdvance: (nextIdx: number) => void) => {
      if (!hasBrowserSpeech()) {
        setIsPlaying(false);
        setIsLoadingAudio(false);
        setErrorMessage('Browser offline speech synthesis is not supported in this browser.');
        return;
      }

      const seg = segments[idx];
      if (!seg) return;

      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(seg.text);
      utterance.lang = langOption.bcp47;
      utterance.rate = speed;

      const voices = window.speechSynthesis.getVoices();
      const langPrefix = langOption.bcp47.split('-')[0].toLowerCase();
      const matchingVoice =
        voices.find((v) => v.lang.toLowerCase() === langOption.bcp47.toLowerCase()) ||
        voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix));
      if (matchingVoice) {
        utterance.voice = matchingVoice;
      }

      utterance.onend = () => {
        if (playSessionRef.current !== session) return;
        if (idx + 1 < segments.length) {
          onAdvance(idx + 1);
        } else {
          setIsPlaying(false);
          setIsLoadingAudio(false);
        }
      };

      utterance.onerror = () => {
        if (playSessionRef.current !== session) return;
        setIsPlaying(false);
        setIsLoadingAudio(false);
        setErrorMessage('Browser speech playback was interrupted.');
      };

      setIsLoadingAudio(false);
      setIsPlaying(true);
      window.speechSynthesis.speak(utterance);
    },
    [segments, langOption.bcp47, speed]
  );

  const playSegmentAt = useCallback(
    async (idx: number, selectedVoice = voiceName, selectedEngine: NarrationEngine = engine) => {
      if (idx < 0 || idx >= segments.length) {
        stopAllPlayback();
        setIsPlaying(false);
        setIsLoadingAudio(false);
        return;
      }

      const session = ++playSessionRef.current;
      stopAllPlayback();
      setCurrentIndex(idx);
      setErrorMessage(null);
      setStatusNotice(null);
      setIsPlaying(true);

      const seg = segments[idx];
      onActiveBlockChange(seg.blockId);

      const el = document.getElementById(seg.blockId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }

      if (selectedEngine === 'browser') {
        playWithBrowserSpeech(idx, session, (nextIdx) => {
          void playSegmentAt(nextIdx, selectedVoice, 'browser');
        });
        return;
      }

      setIsLoadingAudio(true);

      try {
        const audioUrl = await fetchAudioUrl(seg, selectedVoice);
        if (playSessionRef.current !== session) return;

        if (idx + 1 < segments.length) {
          void fetchAudioUrl(segments[idx + 1], selectedVoice).catch(() => {});
        }

        const audio = new Audio(audioUrl);
        audio.playbackRate = speed;
        audioRef.current = audio;

        audio.onended = () => {
          if (playSessionRef.current !== session) return;
          if (idx + 1 < segments.length) {
            void playSegmentAt(idx + 1, selectedVoice, 'gemini');
          } else {
            setIsPlaying(false);
            setIsLoadingAudio(false);
          }
        };

        audio.onerror = () => {
          if (playSessionRef.current !== session) return;
          setIsPlaying(false);
          setIsLoadingAudio(false);
          setErrorMessage('Audio playback failed in the browser.');
        };

        setIsLoadingAudio(false);
        await audio.play();
      } catch (err) {
        if (playSessionRef.current !== session) return;
        // Seamless Zero-AI fallback to browser offline speech if cloud TTS is not configured
        const isServiceUnavailable =
          err instanceof ApiClientError && (err.status === 503 || err.status === 401);
        if (isServiceUnavailable && hasBrowserSpeech()) {
          setEngine('browser');
          setStatusNotice(
            'Cloud TTS key is not configured — switched automatically to Zero-AI Offline Browser Speech.'
          );
          playWithBrowserSpeech(idx, session, (nextIdx) => {
            void playSegmentAt(nextIdx, selectedVoice, 'browser');
          });
          return;
        }
        setIsPlaying(false);
        setIsLoadingAudio(false);
        setErrorMessage(
          err instanceof Error ? err.message : 'Unable to synthesize speech for this paragraph.'
        );
      }
    },
    [
      segments,
      voiceName,
      engine,
      speed,
      fetchAudioUrl,
      stopAllPlayback,
      onActiveBlockChange,
      playWithBrowserSpeech,
    ]
  );

  useEffect(() => {
    if (!jumpToBlockId) return;
    const idx = segments.findIndex((s) => s.blockId === jumpToBlockId);
    if (idx >= 0) {
      void playSegmentAt(idx, voiceName, engine);
    }
  }, [jumpToBlockId, segments, playSegmentAt, voiceName, engine]);

  const handlePlayPause = () => {
    if (segments.length === 0) return;

    if (engine === 'browser') {
      if (isPlaying && hasBrowserSpeech()) {
        playSessionRef.current += 1;
        window.speechSynthesis.cancel();
        setIsPlaying(false);
        return;
      }
      void playSegmentAt(currentIndex, voiceName, 'browser');
      return;
    }

    if (isPlaying && !isLoadingAudio && audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
      return;
    }

    if (!isPlaying && audioRef.current && audioRef.current.src) {
      setErrorMessage(null);
      setIsPlaying(true);
      void audioRef.current.play().catch(() => {
        void playSegmentAt(currentIndex, voiceName, 'gemini');
      });
      return;
    }

    if (isLoadingAudio) {
      playSessionRef.current += 1;
      stopAllPlayback();
      setIsLoadingAudio(false);
      setIsPlaying(false);
      return;
    }

    void playSegmentAt(currentIndex, voiceName, 'gemini');
  };

  const handleChangeVoice = (nextVoice: string) => {
    setVoiceName(nextVoice);
    if ((isPlaying || isLoadingAudio) && engine === 'gemini') {
      void playSegmentAt(currentIndex, nextVoice, 'gemini');
    }
  };

  const handleSwitchEngine = (nextEngine: NarrationEngine) => {
    if (nextEngine === engine) return;
    setEngine(nextEngine);
    setErrorMessage(null);
    setStatusNotice(null);
    if (isPlaying || isLoadingAudio) {
      void playSegmentAt(currentIndex, voiceName, nextEngine);
    }
  };

  const currentSeg = segments[currentIndex];

  return (
    <div
      role="region"
      aria-label="Read Aloud Narration Controls"
      className="bg-white border-b border-[#E4E4E7] px-6 py-2.5 shrink-0"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Left: Transport & Current Position */}
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex items-center gap-1">
            <Tooltip content="Jump to previous paragraph" side="bottom">
              <button
                type="button"
                disabled={currentIndex <= 0}
                onClick={() => void playSegmentAt(currentIndex - 1)}
                aria-label="Previous paragraph"
                className="p-1.5 rounded border border-[#E4E4E7] text-[#18181B] hover:bg-[#F1F1EE] disabled:opacity-35 transition-colors"
              >
                <SkipBack className="w-3.5 h-3.5" />
              </button>
            </Tooltip>

            <Tooltip
              content={
                engine === 'browser'
                  ? 'Narrate aloud locally using your browser speech engine (Zero-AI offline mode)'
                  : 'Narrate aloud using server-configured Gemini Studio TTS'
              }
              side="bottom"
            >
              <button
                type="button"
                onClick={handlePlayPause}
                disabled={segments.length === 0 || (engine === 'browser' && !browserSpeechSupported)}
                aria-label={isPlaying ? 'Pause narration' : 'Play narration'}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-xs font-medium whitespace-nowrap transition-colors disabled:opacity-45"
              >
                {isLoadingAudio ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : isPlaying ? (
                  <Pause className="w-3.5 h-3.5" />
                ) : (
                  <Play className="w-3.5 h-3.5" />
                )}
                <span>{isLoadingAudio ? 'Voicing…' : isPlaying ? 'Pause' : 'Read Aloud'}</span>
              </button>
            </Tooltip>

            <Tooltip content="Jump to next paragraph" side="bottom">
              <button
                type="button"
                disabled={currentIndex >= segments.length - 1}
                onClick={() => void playSegmentAt(currentIndex + 1)}
                aria-label="Next paragraph"
                className="p-1.5 rounded border border-[#E4E4E7] text-[#18181B] hover:bg-[#F1F1EE] disabled:opacity-35 transition-colors"
              >
                <SkipForward className="w-3.5 h-3.5" />
              </button>
            </Tooltip>
          </div>

          <div className="min-w-0 hidden sm:block">
            <div className="flex items-center gap-2 text-xs">
              <Volume2 className="w-3.5 h-3.5 text-[#1D4ED8] shrink-0" aria-hidden="true" />
              <span className="font-mono text-[11px] font-semibold tabular-nums text-[#18181B] whitespace-nowrap">
                ¶ {segments.length > 0 ? currentIndex + 1 : 0} / {segments.length}
              </span>
              <span className="font-mono text-[10px] text-[#1D4ED8] whitespace-nowrap">
                {langOption.bcp47} · {langOption.direction.toUpperCase()}
              </span>
              <span className="text-[#D4D4D8]" aria-hidden="true">|</span>
              <span
                dir={langOption.direction}
                lang={langOption.bcp47}
                className="text-[11px] text-[#52525B] truncate max-w-[220px] lg:max-w-[320px]"
              >
                {currentSeg ? currentSeg.preview : 'Click any paragraph to narrate'}
              </span>
            </div>
          </div>
        </div>

        {/* Right: Engine Switcher (Offline Browser vs Cloud TTS), Voice, Speed & Dismiss */}
        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          <div
            role="group"
            aria-label="Narration engine"
            className="flex items-center p-0.5 bg-[#F1F1EE] rounded-md border border-[#E4E4E7]"
          >
            <Tooltip
              content="100% Zero-AI offline narration powered by your browser’s built-in Web Speech API"
              side="bottom"
            >
              <button
                type="button"
                onClick={() => handleSwitchEngine('browser')}
                className={`px-2 py-1 text-[11px] font-medium rounded whitespace-nowrap transition-colors ${
                  engine === 'browser'
                    ? 'bg-white text-[#15803D] shadow-xs'
                    : 'text-[#52525B] hover:text-[#18181B]'
                }`}
              >
                Offline Speech
              </button>
            </Tooltip>
            <Tooltip
              content={
                ttsCloudAvailable
                  ? 'Optional neural audiobook narration via server-configured GEMINI_API_KEY'
                  : 'Optional Gemini TTS requires GEMINI_API_KEY in server .env (falls back to Offline Speech)'
              }
              side="bottom"
            >
              <button
                type="button"
                onClick={() => handleSwitchEngine('gemini')}
                className={`px-2 py-1 text-[11px] font-medium rounded whitespace-nowrap transition-colors ${
                  engine === 'gemini'
                    ? 'bg-white text-[#1D4ED8] shadow-xs'
                    : 'text-[#52525B] hover:text-[#18181B]'
                }`}
              >
                Gemini TTS{ttsCloudAvailable ? '' : ' (BYOK)'}
              </button>
            </Tooltip>
          </div>

          {engine === 'gemini' && (
            <Tooltip content="Select Gemini Studio neural narrator voice profile" side="bottom">
              <label className="inline-flex items-center gap-1.5 text-xs text-[#52525B]">
                <span className="sr-only">Narrator Voice</span>
                <select
                  value={voiceName}
                  onChange={(e) => handleChangeVoice(e.target.value)}
                  aria-label="Narrator Voice"
                  className="px-2 py-1 text-xs font-medium text-[#18181B] bg-[#F8F8F6] border border-[#D4D4D8] rounded-md focus-visible:outline-2 focus-visible:outline-[#1D4ED8]"
                >
                  {VOICE_OPTIONS.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.label}
                    </option>
                  ))}
                </select>
              </label>
            </Tooltip>
          )}

          <Tooltip content="Adjust narration playback rate" side="bottom">
            <div
              role="group"
              aria-label="Playback speed"
              className="flex items-center p-0.5 bg-[#F1F1EE] rounded-md border border-[#E4E4E7]"
            >
              {SPEED_OPTIONS.map((rate) => (
                <button
                  key={rate}
                  type="button"
                  onClick={() => setSpeed(rate)}
                  className={`px-1.5 py-1 font-mono text-[11px] font-medium rounded whitespace-nowrap transition-colors ${
                    speed === rate
                      ? 'bg-white text-[#18181B] shadow-xs'
                      : 'text-[#52525B] hover:text-[#18181B]'
                  }`}
                >
                  {rate}×
                </button>
              ))}
            </div>
          </Tooltip>

          <Tooltip content="Close Read Aloud bar" side="bottom">
            <button
              type="button"
              onClick={() => {
                stopAllPlayback();
                onActiveBlockChange(null);
                onClose();
              }}
              aria-label="Close Read Aloud bar"
              className="p-1.5 rounded text-[#52525B] hover:text-[#18181B] hover:bg-[#F1F1EE] transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </Tooltip>
        </div>
      </div>

      {statusNotice && !errorMessage && (
        <p role="status" className="mt-2 text-xs text-[#15803D] font-medium">
          {statusNotice}
        </p>
      )}

      {errorMessage && (
        <p role="alert" className="mt-2 text-xs text-[#B91C1C] font-medium">
          {errorMessage}
        </p>
      )}
    </div>
  );
}
