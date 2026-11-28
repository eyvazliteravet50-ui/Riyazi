import { useState } from 'react';
import { ArrowRight, CheckCircle2, Play, RotateCcw, XCircle } from 'lucide-react';
import { QUIZ_QUESTIONS, TOPICS } from '../data/problems';
import { QuizQuestion, TopicParams } from '../types/math';

interface QuizViewProps {
  onExplainInMotion: (config: TopicParams) => void;
}

export function QuizView({ onExplainInMotion }: QuizViewProps) {
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});

  const answeredCount = Object.keys(selectedAnswers).length;
  const correctCount = QUIZ_QUESTIONS.filter(
    (q) => selectedAnswers[q.id] === q.correctIndex
  ).length;

  const getTopicLabel = (q: QuizQuestion) =>
    TOPICS.find((t) => t.id === q.topic)?.shortLabel ?? q.topic;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="text-xs text-slate-500 flex items-center gap-2">
            <span>Bilik Yoxlaması</span>
            <span aria-hidden="true">·</span>
            <span>5 Mövzu üzrə İmtahan Sualları</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
            Özünü Yoxla və Motion İzahına Keç
          </h1>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right">
            <div className="text-xs text-slate-500">Nəticə</div>
            <div className="font-mono text-lg font-bold text-slate-900 tabular-nums">
              {correctCount} / {QUIZ_QUESTIONS.length} doğru
            </div>
          </div>
          {answeredCount > 0 && (
            <button
              type="button"
              onClick={() => setSelectedAnswers({})}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Sıfırla</span>
            </button>
          )}
        </div>
      </div>

      <div className="space-y-5">
        {QUIZ_QUESTIONS.map((q, idx) => {
          const picked = selectedAnswers[q.id];
          const isAnswered = picked !== undefined;
          const isCorrect = picked === q.correctIndex;

          return (
            <article
              key={q.id}
              className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-semibold text-slate-700">
                    Sual {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{getTopicLabel(q)}</span>
                  <span aria-hidden="true">·</span>
                  <span>{q.difficulty}</span>
                </div>
                {isAnswered && (
                  <span
                    className={`inline-flex items-center gap-1 font-medium ${
                      isCorrect ? 'text-emerald-700' : 'text-red-700'
                    }`}
                  >
                    {isCorrect ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Doğrudur</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Yanlışdır</span>
                      </>
                    )}
                  </span>
                )}
              </div>

              <h2 className="text-base sm:text-lg font-medium text-slate-900 leading-relaxed">
                {q.question}
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {q.options.map((opt, optIdx) => {
                  const isThisPicked = picked === optIdx;
                  const isThisCorrect = optIdx === q.correctIndex;

                  let btnClass =
                    'bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100';
                  if (isAnswered) {
                    if (isThisCorrect) {
                      btnClass = 'bg-emerald-50 border-emerald-400 text-emerald-950 font-semibold';
                    } else if (isThisPicked) {
                      btnClass = 'bg-red-50 border-red-300 text-red-900';
                    } else {
                      btnClass = 'bg-white border-slate-200 text-slate-400';
                    }
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      disabled={isAnswered}
                      onClick={() =>
                        setSelectedAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                      }
                      className={`text-left px-4 py-3 rounded-lg border text-sm transition-colors flex items-center justify-between cursor-pointer disabled:cursor-default ${btnClass}`}
                    >
                      <span>
                        <span className="font-mono text-xs mr-2 opacity-60">
                          {String.fromCharCode(65 + optIdx)})
                        </span>
                        {opt}
                      </span>
                    </button>
                  );
                })}
              </div>

              {isAnswered && (
                <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="font-mono text-xs text-slate-700 bg-slate-50 px-3 py-2 rounded-lg border border-slate-200">
                    {q.shortProof}
                  </div>
                  <button
                    type="button"
                    onClick={() => onExplainInMotion(q.presetToExplain)}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>Motion ilə İzah Et</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
