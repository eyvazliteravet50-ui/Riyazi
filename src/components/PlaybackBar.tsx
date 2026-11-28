import { Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';

interface PlaybackBarProps {
  progress: number; // 0..1
  isPlaying: boolean;
  speed: number;
  onTogglePlay: () => void;
  onReset: () => void;
  onScrub: (value: number) => void;
  onPrevStep: () => void;
  onNextStep: () => void;
  onChangeSpeed: (speed: number) => void;
  activeStepIndex: number;
  totalSteps: number;
}

const SPEEDS = [0.5, 1, 1.5, 2];

export function PlaybackBar({
  progress,
  isPlaying,
  speed,
  onTogglePlay,
  onReset,
  onScrub,
  onPrevStep,
  onNextStep,
  onChangeSpeed,
  activeStepIndex,
  totalSteps,
}: PlaybackBarProps) {
  const pct = Math.round(progress * 100);

  return (
    <div className="bg-slate-50 border-t border-slate-200 px-4 sm:px-5 py-3.5 flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <span className="font-mono text-xs text-slate-500 tabular-nums whitespace-nowrap shrink-0 w-10">
          {pct}%
        </span>
        <input
          type="range"
          min={0}
          max={1}
          step={0.002}
          value={progress}
          onChange={(e) => onScrub(parseFloat(e.target.value))}
          aria-label="Animasiya zaman xətti"
          className="math-slider w-full cursor-pointer"
        />
        <span className="font-mono text-xs text-slate-500 tabular-nums whitespace-nowrap shrink-0">
          {totalSteps > 0 ? `Addım ${activeStepIndex}/${totalSteps}` : 'Hazır'}
        </span>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onTogglePlay}
            className="inline-flex items-center gap-2 px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white text-xs sm:text-sm font-medium rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span>{isPlaying ? 'Dayandır' : progress >= 0.995 ? 'Yenidən Oynat' : 'Oynat'}</span>
          </button>

          <button
            type="button"
            onClick={onPrevStep}
            disabled={totalSteps === 0}
            title="Əvvəlki addım"
            aria-label="Əvvəlki addım"
            className="p-2 min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40 transition-colors cursor-pointer"
          >
            <SkipBack className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onNextStep}
            disabled={totalSteps === 0}
            title="Növbəti addım"
            aria-label="Növbəti addım"
            className="p-2 min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40 transition-colors cursor-pointer"
          >
            <SkipForward className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onReset}
            title="Sıfırla"
            aria-label="Animasiyanı sıfırla"
            className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Sıfırla</span>
          </button>
        </div>

        <div className="flex items-center gap-1 bg-white border border-slate-200 p-1 rounded-lg">
          <span className="text-xs text-slate-500 px-2 whitespace-nowrap">Sürət:</span>
          {SPEEDS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => onChangeSpeed(s)}
              className={`px-2.5 py-1 text-xs font-mono tabular-nums rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                speed === s
                  ? 'bg-slate-900 text-white font-medium'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {s}×
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
