import { Plus } from 'lucide-react';

export type AppView = 'practice' | 'reports';

interface TopBarProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  onOpenAddExercise: () => void;
  runsCount: number;
}

export function TopBar({
  activeView,
  onNavigate,
  onOpenAddExercise,
  runsCount,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('practice')}
          className="font-display text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 rounded"
        >
          BrightMath
        </button>

        {/* Zone 2: Clean Text Navigation Links */}
        <nav aria-label="Primary navigation" className="flex items-center gap-6 sm:gap-8">
          <button
            type="button"
            onClick={() => onNavigate('practice')}
            className={`relative py-2 text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 rounded ${
              activeView === 'practice'
                ? 'text-blue-600'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Practice
            {activeView === 'practice' && (
              <span
                aria-hidden="true"
                className="absolute inset-x-0 -bottom-[13px] h-0.5 bg-blue-600 rounded-full"
              />
            )}
          </button>

          <button
            type="button"
            onClick={() => onNavigate('reports')}
            className={`relative py-2 text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 rounded ${
              activeView === 'reports'
                ? 'text-blue-600'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Reports{runsCount > 0 ? ` (${runsCount})` : ''}
            {activeView === 'reports' && (
              <span
                aria-hidden="true"
                className="absolute inset-x-0 -bottom-[13px] h-0.5 bg-blue-600 rounded-full"
              />
            )}
          </button>
        </nav>

        {/* Zone 3: 1 Primary Action */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={onOpenAddExercise}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>New Exercise</span>
          </button>
        </div>
      </div>
    </header>
  );
}
