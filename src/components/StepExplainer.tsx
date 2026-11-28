import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { ComputedSolution } from '../types/math';

interface StepExplainerProps {
  solution: ComputedSolution;
  progress: number;
  onJumpToProgress: (p: number) => void;
}

export function StepExplainer({
  solution,
  progress,
  onJumpToProgress,
}: StepExplainerProps) {
  if (!solution.isValid && solution.warningMessage) {
    return (
      <div className="space-y-3">
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <div>
            <div className="text-sm font-semibold text-red-900">Riyazi şərt ödənmir</div>
            <p className="text-xs text-red-700 mt-1 leading-relaxed">
              {solution.warningMessage}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Synchronized Steps List */}
      <div className="space-y-2.5">
        {solution.steps.map((step) => {
          const isActive =
            progress >= step.thresholdStart &&
            (progress < step.thresholdEnd ||
              (step.index === solution.steps.length && progress >= step.thresholdStart));
          const isCompleted = progress >= step.thresholdEnd;

          return (
            <button
              key={step.index}
              type="button"
              onClick={() =>
                onJumpToProgress(Math.min(1, (step.thresholdStart + step.thresholdEnd) / 2))
              }
              className={`w-full text-left rounded-xl p-3.5 border transition-all duration-150 cursor-pointer ${
                isActive
                  ? 'bg-sky-50/70 border-sky-300 shadow-xs'
                  : isCompleted
                  ? 'bg-white border-slate-200'
                  : 'bg-slate-50/60 border-slate-200/80 opacity-70 hover:opacity-100'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-900">
                  {String(step.index).padStart(2, '0')}. {step.title}
                </span>
                <span className="font-mono text-[11px] text-slate-500 tabular-nums shrink-0">
                  {isActive ? 'İzlənir' : isCompleted ? 'Tamamlandı' : 'Gözləyir'}
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">{step.explanation}</p>
              <div className="mt-2 px-2.5 py-1.5 bg-white border border-slate-200 rounded-md font-mono text-xs text-slate-800 tabular-nums overflow-x-auto">
                {step.formula}
              </div>
            </button>
          );
        })}
      </div>

      {/* Final Result Card */}
      <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4">
        <div className="flex items-center gap-2 text-emerald-800 text-xs font-semibold">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{solution.finalAnswerLabel}</span>
        </div>
        <div className="font-mono text-lg sm:text-xl font-bold text-emerald-950 mt-1 tabular-nums">
          {solution.finalAnswerValue}
        </div>
        <p className="text-xs text-emerald-800/90 mt-2 pt-2 border-t border-emerald-200/70 leading-relaxed">
          {solution.keyInsight}
        </p>
      </div>
    </div>
  );
}
