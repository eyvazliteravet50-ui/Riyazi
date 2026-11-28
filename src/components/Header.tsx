import { TOPICS } from '../data/problems';
import { TopicId } from '../types/math';

interface HeaderProps {
  activeTopic: TopicId;
  onSelectTopic: (topic: TopicId) => void;
  isQuizOpen: boolean;
  onToggleQuiz: () => void;
}

export function Header({
  activeTopic,
  onSelectTopic,
  isQuizOpen,
  onToggleQuiz,
}: HeaderProps) {
  return (
    <header className="bg-white border-b border-slate-200">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element brand wordmark */}
        <button
          type="button"
          onClick={() => {
            if (isQuizOpen) onToggleQuiz();
            onSelectTopic('work-pool');
          }}
          className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-600 cursor-pointer"
        >
          Riyazi Motion
        </button>

        {/* Zone 2: concise single-line topic nav links */}
        <nav
          aria-label="Mövzular"
          className="hidden md:flex items-center gap-5 text-sm font-medium"
        >
          {TOPICS.map((t) => {
            const isActive = !isQuizOpen && activeTopic === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  if (isQuizOpen) onToggleQuiz();
                  onSelectTopic(t.id);
                }}
                className={`relative py-2 whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-600 ${
                  isActive
                    ? 'text-sky-700 font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t.shortLabel}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-sky-600 rounded-full"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={onToggleQuiz}
            className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 ${
              isQuizOpen
                ? 'bg-slate-100 text-slate-900 hover:bg-slate-200 border border-slate-200'
                : 'bg-slate-900 text-white hover:bg-slate-800'
            }`}
          >
            {isQuizOpen ? 'İzah Məkanına Qayıt' : 'Özünü Yoxla'}
          </button>
        </div>
      </div>

      {/* Mobile topic switcher row */}
      <div className="md:hidden border-t border-slate-100 px-4 py-2 flex items-center gap-2 overflow-x-auto">
        {TOPICS.map((t) => {
          const isActive = !isQuizOpen && activeTopic === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                if (isQuizOpen) onToggleQuiz();
                onSelectTopic(t.id);
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                isActive
                  ? 'bg-sky-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {t.shortLabel}
            </button>
          );
        })}
      </div>
    </header>
  );
}
