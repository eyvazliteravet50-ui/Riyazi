import { Check, Copy, Share2, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Header } from './components/Header';
import { ParameterControls } from './components/ParameterControls';
import { PlaybackBar } from './components/PlaybackBar';
import { QuizView } from './components/QuizView';
import { StepExplainer } from './components/StepExplainer';
import { AgeVisualizer } from './components/visualizers/AgeVisualizer';
import { InformaticsVisualizer } from './components/visualizers/InformaticsVisualizer';
import { PercentageVisualizer } from './components/visualizers/PercentageVisualizer';
import { RiverBoatVisualizer } from './components/visualizers/RiverBoatVisualizer';
import { VennVisualizer } from './components/visualizers/VennVisualizer';
import { WorkPoolVisualizer } from './components/visualizers/WorkPoolVisualizer';
import { PROBLEM_PRESETS, TOPICS } from './data/problems';
import { ProblemPreset, TopicId, TopicParams } from './types/math';
import { getSolutionForConfig } from './utils/mathEngine';
import {
  copyTextToClipboard,
  decodeShareStateFromUrl,
  encodeShareUrl,
} from './utils/shareState';

export default function App() {
  const [initialShared] = useState(() => decodeShareStateFromUrl());

  const [activeTopic, setActiveTopic] = useState<TopicId>(
    initialShared?.config.topic ?? 'work-pool'
  );
  const [isQuizOpen, setIsQuizOpen] = useState(false);

  const topicPresets = useMemo(
    () => PROBLEM_PRESETS.filter((p) => p.topic === activeTopic),
    [activeTopic]
  );

  const [selectedPresetId, setSelectedPresetId] = useState<string>(
    initialShared?.selectedPresetId ?? 'wp-1'
  );
  const [isCustomMode, setIsCustomMode] = useState<boolean>(
    initialShared?.isCustomMode ?? false
  );
  const [config, setConfig] = useState<TopicParams>(
    initialShared?.config ?? PROBLEM_PRESETS[0].config
  );

  const [progress, setProgress] = useState<number>(initialShared?.progress ?? 0.65);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);

  const [rightTab, setRightTab] = useState<'steps' | 'params'>('steps');
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [copiedJustNow, setCopiedJustNow] = useState(false);

  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const shareUrl = useMemo(() => {
    if (!isShareOpen) return null;
    return encodeShareUrl({
      config,
      progress,
      selectedPresetId,
      isCustomMode,
    });
  }, [isShareOpen, config, progress, selectedPresetId, isCustomMode]);

  const activeTopicMeta = useMemo(
    () => TOPICS.find((t) => t.id === activeTopic) ?? TOPICS[0],
    [activeTopic]
  );

  const activePreset: ProblemPreset | undefined = useMemo(
    () => PROBLEM_PRESETS.find((p) => p.id === selectedPresetId),
    [selectedPresetId]
  );

  const solution = useMemo(() => getSolutionForConfig(config), [config]);

  const activeStepIndex = useMemo(() => {
    if (solution.steps.length === 0) return 0;
    const found = solution.steps.find(
      (s) =>
        progress >= s.thresholdStart &&
        (progress < s.thresholdEnd || s.index === solution.steps.length)
    );
    return found ? found.index : solution.steps.length;
  }, [progress, solution.steps]);

  // Animation loop
  useEffect(() => {
    if (!isPlaying) {
      lastTimeRef.current = null;
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      return;
    }

    const baseDurationMs = 7500; // 7.5s for full 0 -> 1 animation at 1x speed

    const tick = (now: number) => {
      if (lastTimeRef.current === null) {
        lastTimeRef.current = now;
      }
      const dt = now - lastTimeRef.current;
      lastTimeRef.current = now;

      setProgress((prev) => {
        const next = prev + (dt * speed) / baseDurationMs;
        if (next >= 1) {
          setIsPlaying(false);
          return 1;
        }
        return next;
      });

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [isPlaying, speed]);

  const handleSelectTopic = useCallback((topic: TopicId) => {
    setActiveTopic(topic);
    const firstPreset = PROBLEM_PRESETS.find((p) => p.topic === topic);
    if (firstPreset) {
      setSelectedPresetId(firstPreset.id);
      setConfig(firstPreset.config);
      setIsCustomMode(false);
    }
    setIsShareOpen(false);
    setIsPlaying(true);
    setProgress(0);
  }, []);

  const handleSelectPreset = useCallback((preset: ProblemPreset) => {
    setSelectedPresetId(preset.id);
    setConfig(preset.config);
    setIsCustomMode(false);
    setIsShareOpen(false);
    setProgress(0);
    setIsPlaying(true);
  }, []);

  const handleCustomConfigChange = useCallback((next: TopicParams) => {
    setConfig(next);
    setIsCustomMode(true);
  }, []);

  const handleShare = useCallback(async () => {
    const url = encodeShareUrl({
      config,
      progress,
      selectedPresetId,
      isCustomMode,
    });
    setIsShareOpen(true);
    try {
      window.history.replaceState(null, '', url);
    } catch {
      // Ignore history errors in restricted frames
    }
    const copied = await copyTextToClipboard(url);
    if (copied) {
      setCopiedJustNow(true);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopiedJustNow(false), 2500);
    }
  }, [config, progress, selectedPresetId, isCustomMode]);

  const handleTogglePlay = useCallback(() => {
    if (isPlaying) {
      setIsPlaying(false);
    } else {
      if (progress >= 0.995) {
        setProgress(0);
      }
      setIsPlaying(true);
    }
  }, [isPlaying, progress]);

  const handleReset = useCallback(() => {
    setIsPlaying(false);
    setProgress(0);
  }, []);

  const handleScrub = useCallback((val: number) => {
    setIsPlaying(false);
    setProgress(val);
  }, []);

  const handlePrevStep = useCallback(() => {
    if (solution.steps.length === 0) return;
    setIsPlaying(false);
    const targetIdx = Math.max(0, activeStepIndex - 2);
    const step = solution.steps[targetIdx];
    setProgress(step ? step.thresholdStart + 0.02 : 0);
  }, [activeStepIndex, solution.steps]);

  const handleNextStep = useCallback(() => {
    if (solution.steps.length === 0) return;
    setIsPlaying(false);
    const targetIdx = Math.min(solution.steps.length - 1, activeStepIndex);
    const step = solution.steps[targetIdx];
    setProgress(step ? Math.min(1, (step.thresholdStart + step.thresholdEnd) / 2) : 1);
  }, [activeStepIndex, solution.steps]);

  const handleExplainFromQuiz = useCallback((quizConfig: TopicParams) => {
    setIsQuizOpen(false);
    setActiveTopic(quizConfig.topic);
    setConfig(quizConfig);
    setIsCustomMode(true);
    setRightTab('steps');
    setProgress(0);
    setIsPlaying(true);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Header
        activeTopic={activeTopic}
        onSelectTopic={handleSelectTopic}
        isQuizOpen={isQuizOpen}
        onToggleQuiz={() => {
          setIsPlaying(false);
          setIsQuizOpen((v) => !v);
        }}
      />

      {isQuizOpen ? (
        <main className="flex-1">
          <QuizView onExplainInMotion={handleExplainFromQuiz} />
        </main>
      ) : (
        <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {/* Topic Intro Row */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 mb-6 border-b border-slate-200">
            <div className="max-w-2xl">
              <div className="text-xs text-slate-500 flex items-center gap-2">
                <span>İnteraktiv Motion İzahı</span>
                <span aria-hidden="true">·</span>
                <span>{activeTopicMeta.shortLabel}</span>
                {activePreset && !isCustomMode && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{activePreset.difficulty} səviyyə</span>
                  </>
                )}
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mt-1 text-balance">
                {activeTopicMeta.title}
              </h1>
              <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                {activeTopicMeta.subtitle}
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-lg px-4 py-2.5 shrink-0">
              <div className="text-[11px] text-slate-500">Əsas riyazi model</div>
              <div className="font-mono text-xs sm:text-sm font-semibold text-slate-900 tabular-nums mt-0.5">
                {activeTopicMeta.coreFormula}
              </div>
            </div>
          </div>

          {/* Curated Problem Preset Strip */}
          <div className="mb-6">
            <div className="text-xs font-medium text-slate-500 mb-2">
              Hazır məsələ ssenariləri (və ya sağ paneldən öz rəqəmlərinizi qurun):
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {topicPresets.map((preset) => {
                const isSelected = !isCustomMode && selectedPresetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleSelectPreset(preset)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer text-left ${
                      isSelected
                        ? 'bg-sky-600 border-sky-600 text-white'
                        : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    {preset.title}
                  </button>
                );
              })}
              {isCustomMode && (
                <span className="text-xs text-sky-700 font-medium px-2">
                  Sərbəst parametr rejimi aktivdir
                </span>
              )}
            </div>
          </div>

          {/* Two-Zone Sandbox Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left / Dominant Zone: Interactive Motion Stage */}
            <section
              aria-label="İnteraktiv Motion Səhnəsi"
              className="lg:col-span-7 xl:col-span-8 bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col"
            >
              {/* Problem Statement Header */}
              <div className="px-5 py-4 border-b border-slate-200 bg-white">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="font-display text-base sm:text-lg font-semibold text-slate-900">
                    {isCustomMode
                      ? `${activeTopicMeta.shortLabel} — Sərbəst Modelləşdirmə`
                      : activePreset?.title}
                  </h2>
                  <button
                    type="button"
                    onClick={handleShare}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
                  >
                    {copiedJustNow ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span className="text-emerald-700">Link kopyalandı</span>
                      </>
                    ) : (
                      <>
                        <Share2 className="w-3.5 h-3.5 text-slate-600" />
                        <span>Paylaş</span>
                      </>
                    )}
                  </button>
                </div>

                {shareUrl && (
                  <div className="mt-3 p-2.5 bg-slate-50 border border-slate-200 rounded-lg flex items-center gap-2">
                    <input
                      type="text"
                      readOnly
                      value={shareUrl}
                      onFocus={(e) => e.currentTarget.select()}
                      aria-label="Paylaşım linki"
                      className="flex-1 min-w-0 bg-white border border-slate-200 rounded-md px-2.5 py-1.5 font-mono text-xs text-slate-700 focus:outline-none focus:border-sky-500"
                    />
                    <button
                      type="button"
                      onClick={async () => {
                        const ok = await copyTextToClipboard(shareUrl);
                        if (ok) {
                          setCopiedJustNow(true);
                          if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
                          copyTimerRef.current = window.setTimeout(
                            () => setCopiedJustNow(false),
                            2500
                          );
                        }
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-sky-600 hover:bg-sky-700 text-white text-xs font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>Kopyala</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsShareOpen(false)}
                      aria-label="Paylaşım panelini bağla"
                      className="p-1.5 text-slate-400 hover:text-slate-700 rounded-md cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}

                <p className="text-sm text-slate-700 mt-1.5 leading-relaxed">
                  {isCustomMode
                    ? 'Sağ paneldəki sürgü və parametrləri dəyişdirərək öz məsələnizin canlı motion izahını izləyin.'
                    : activePreset?.statement}
                </p>
                {!isCustomMode && activePreset?.tip && (
                  <p className="text-xs text-slate-500 mt-2">
                    İpucu: {activePreset.tip}
                  </p>
                )}
              </div>

              {/* Motion Canvas */}
              <div className="blueprint-grid bg-slate-50/70 p-4 sm:p-6 min-h-[390px] flex flex-col justify-center">
                {config.topic === 'work-pool' && (
                  <WorkPoolVisualizer params={config.params} progress={progress} />
                )}
                {config.topic === 'percentage' && (
                  <PercentageVisualizer params={config.params} progress={progress} />
                )}
                {config.topic === 'age' && (
                  <AgeVisualizer params={config.params} progress={progress} />
                )}
                {config.topic === 'river-boat' && (
                  <RiverBoatVisualizer params={config.params} progress={progress} />
                )}
                {config.topic === 'venn' && (
                  <VennVisualizer params={config.params} progress={progress} />
                )}
                {config.topic === 'informatics' && (
                  <InformaticsVisualizer params={config.params} progress={progress} />
                )}
              </div>

              {/* Playback Controller */}
              <PlaybackBar
                progress={progress}
                isPlaying={isPlaying}
                speed={speed}
                onTogglePlay={handleTogglePlay}
                onReset={handleReset}
                onScrub={handleScrub}
                onPrevStep={handlePrevStep}
                onNextStep={handleNextStep}
                onChangeSpeed={setSpeed}
                activeStepIndex={activeStepIndex}
                totalSteps={solution.steps.length}
              />
            </section>

            {/* Right Zone: Control & Step-by-Step Concept Deck */}
            <aside
              aria-label="Həll Addımları və Parametrlər"
              className="lg:col-span-5 xl:col-span-4 bg-white border border-slate-200 rounded-2xl overflow-hidden"
            >
              <div className="p-2 bg-slate-50 border-b border-slate-200 flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setRightTab('steps')}
                  className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                    rightTab === 'steps'
                      ? 'bg-white text-slate-900 shadow-xs border border-slate-200/70'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Addım-Addım İzah
                </button>
                <button
                  type="button"
                  onClick={() => setRightTab('params')}
                  className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                    rightTab === 'params'
                      ? 'bg-white text-slate-900 shadow-xs border border-slate-200/70'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Parametrləri Dəyiş
                </button>
              </div>

              <div className="p-5">
                {rightTab === 'steps' ? (
                  <StepExplainer
                    solution={solution}
                    progress={progress}
                    onJumpToProgress={(p) => {
                      setIsPlaying(false);
                      setProgress(p);
                    }}
                  />
                ) : (
                  <div className="space-y-5">
                    <ParameterControls
                      config={config}
                      onChange={handleCustomConfigChange}
                    />
                    <div className="pt-4 border-t border-slate-200 flex items-center justify-between">
                      <div>
                        <div className="text-xs text-slate-500">{solution.finalAnswerLabel}</div>
                        <div className="font-mono text-sm font-bold text-emerald-700 tabular-nums mt-0.5">
                          {solution.finalAnswerValue}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setRightTab('steps');
                          setProgress(0);
                          setIsPlaying(true);
                        }}
                        className="px-3.5 py-2 bg-sky-600 hover:bg-sky-700 text-white text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                      >
                        İzaha Bax
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </aside>
          </div>
        </main>
      )}
    </div>
  );
}
