import { Fragment, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Trash2,
  XCircle,
} from 'lucide-react';
import { Exercise, SessionRun } from '../types/math';
import { formatDuration } from '../utils/mathEngine';

interface ReportsPageProps {
  runs: SessionRun[];
  exercises: Exercise[];
  onClearRuns: () => void;
  onGoToPractice: () => void;
}

export function ReportsPage({
  runs,
  exercises,
  onClearRuns,
  onGoToPractice,
}: ReportsPageProps) {
  const [selectedExerciseFilter, setSelectedExerciseFilter] = useState<string>('all');
  const [expandedRunId, setExpandedRunId] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState<boolean>(false);

  const filteredRuns =
    selectedExerciseFilter === 'all'
      ? runs
      : runs.filter((run) => run.exerciseId === selectedExerciseFilter);

  const totalSessions = filteredRuns.length;
  const totalTasksSolved = filteredRuns.reduce((sum, r) => sum + r.taskCount, 0);
  const totalMistakes = filteredRuns.reduce((sum, r) => sum + r.mistakesCount, 0);
  const totalSeconds = filteredRuns.reduce((sum, r) => sum + r.durationSeconds, 0);

  const uniqueExerciseIdsInRuns = Array.from(new Set(runs.map((r) => r.exerciseId)));

  const formatDateTime = (iso: string) => {
    try {
      const date = new Date(iso);
      return date.toLocaleString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return iso;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex flex-col gap-8">
      {/* Page Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Practice Reports
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            All completed practice sessions saved in this browser.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {runs.length > 0 && !confirmClear && (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-slate-600 hover:text-red-700 bg-white border border-slate-200 hover:border-red-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Clear History</span>
            </button>
          )}

          {runs.length > 0 && confirmClear && (
            <div className="flex items-center gap-2 bg-red-50 border border-red-200 px-3 py-1.5 rounded-lg">
              <span className="text-xs font-semibold text-red-800">Delete all saved runs?</span>
              <button
                type="button"
                onClick={() => {
                  onClearRuns();
                  setConfirmClear(false);
                }}
                className="px-2.5 py-1 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded cursor-pointer"
              >
                Yes, clear
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-200 rounded cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={onGoToPractice}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Practice</span>
          </button>
        </div>
      </div>

      {/* Overview Stats Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Sessions Completed</div>
          <div className="font-display text-3xl font-bold text-slate-900 mt-1 tabular-nums">
            {totalSessions}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Tasks Solved</div>
          <div className="font-display text-3xl font-bold text-slate-900 mt-1 tabular-nums">
            {totalTasksSolved}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Total Mistakes</div>
          <div className="font-display text-3xl font-bold text-slate-900 mt-1 tabular-nums">
            {totalMistakes}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Total Practice Time</div>
          <div className="font-display text-3xl font-bold text-slate-900 mt-1 tabular-nums">
            {formatDuration(totalSeconds)}
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      {runs.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-500 mr-1">Filter by exercise:</span>
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
            <button
              type="button"
              onClick={() => setSelectedExerciseFilter('all')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                selectedExerciseFilter === 'all'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All Exercises
            </button>
            {uniqueExerciseIdsInRuns.map((exId) => {
              const matchingEx = exercises.find((e) => e.id === exId);
              const fallbackTitle = runs.find((r) => r.exerciseId === exId)?.exerciseTitle || 'Exercise';
              const label = matchingEx ? matchingEx.title : fallbackTitle;
              return (
                <button
                  key={exId}
                  type="button"
                  onClick={() => setSelectedExerciseFilter(exId)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    selectedExerciseFilter === exId
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Runs Table / Empty State */}
      {filteredRuns.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center flex flex-col items-center gap-3">
          <h2 className="font-display text-xl font-semibold text-slate-900">
            No completed sessions yet
          </h2>
          <p className="text-sm text-slate-600 max-w-md">
            Finish a practice session to see your mistakes, total time taken, and task-by-task history here.
          </p>
          <button
            type="button"
            onClick={onGoToPractice}
            className="mt-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors cursor-pointer"
          >
            Start Practicing
          </button>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-500">
                  <th className="py-3.5 px-4">Date & Time</th>
                  <th className="py-3.5 px-4">Exercise</th>
                  <th className="py-3.5 px-4">Range</th>
                  <th className="py-3.5 px-4 text-right">Tasks</th>
                  <th className="py-3.5 px-4 text-right">Mistakes</th>
                  <th className="py-3.5 px-4 text-right">Time Taken</th>
                  <th className="py-3.5 px-4 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredRuns.map((run) => {
                  const isExpanded = expandedRunId === run.id;
                  return (
                    <Fragment key={run.id}>
                      <tr
                        className="hover:bg-slate-50/80 transition-colors"
                      >
                        <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap tabular-nums">
                          {formatDateTime(run.completedAt)}
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-slate-900">
                          {run.exerciseTitle}
                        </td>
                        <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap tabular-nums">
                          0 – {run.rangeMax}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono font-medium text-slate-800 tabular-nums">
                          {run.taskCount}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono font-semibold tabular-nums">
                          {run.mistakesCount === 0 ? (
                            <span className="text-emerald-700">0</span>
                          ) : (
                            <span className="text-red-700">{run.mistakesCount}</span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono text-slate-800 whitespace-nowrap tabular-nums">
                          {formatDuration(run.durationSeconds)}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedRunId(isExpanded ? null : run.id)
                            }
                            aria-expanded={isExpanded}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-blue-600 hover:bg-blue-50 rounded-md transition-colors cursor-pointer"
                          >
                            <span>{isExpanded ? 'Hide' : 'Inspect'}</span>
                            {isExpanded ? (
                              <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                            ) : (
                              <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                            )}
                          </button>
                        </td>
                      </tr>
                      {isExpanded && (
                        <tr key={`${run.id}-details`} className="bg-slate-50/70">
                          <td colSpan={7} className="px-6 py-4 border-t border-slate-100">
                            <div className="text-xs font-semibold text-slate-500 mb-2.5">
                              Tasks in this session
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                              {run.tasks.map((task, idx) => (
                                <div
                                  key={`${run.id}-task-${idx}`}
                                  className="px-3 py-2 rounded-lg bg-white border border-slate-200 flex items-center justify-between gap-2 text-xs"
                                >
                                  <span className="font-mono font-semibold text-slate-800 tabular-nums">
                                    {task.taskExpression} = {task.expectedAnswer}
                                  </span>
                                  {task.mistakes === 0 ? (
                                    <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold shrink-0">
                                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                                      Clean
                                    </span>
                                  ) : (
                                    <span className="inline-flex items-center gap-1 text-red-700 font-semibold shrink-0 tabular-nums">
                                      <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                                      {task.mistakes} {task.mistakes === 1 ? 'miss' : 'misses'}
                                    </span>
                                  )}
                                </div>
                              ))}
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
