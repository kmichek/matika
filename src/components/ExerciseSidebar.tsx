import { Plus, Trash2 } from 'lucide-react';
import { Exercise } from '../types/math';
import { getNumberFormatLabel, getOperationLabel, getOperationSymbol } from '../utils/mathEngine';

interface ExerciseSidebarProps {
  exercises: Exercise[];
  selectedExerciseId: string;
  onSelectExercise: (id: string) => void;
  onOpenAddExercise: () => void;
  onDeleteExercise: (id: string) => void;
}

export function ExerciseSidebar({
  exercises,
  selectedExerciseId,
  onSelectExercise,
  onOpenAddExercise,
  onDeleteExercise,
}: ExerciseSidebarProps) {
  return (
    <aside className="w-full lg:w-72 shrink-0 bg-white border border-slate-200 rounded-xl p-4 flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
        <div>
          <h2 className="font-display text-base font-semibold text-slate-900">
            Exercises
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Pick a topic or add your own
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenAddExercise}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-600"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Add</span>
        </button>
      </div>

      <ul className="flex flex-col gap-2" role="listbox" aria-label="Math exercises">
        {exercises.map((exercise) => {
          const isSelected = exercise.id === selectedExerciseId;
          const symbol = getOperationSymbol(exercise.operation);

          return (
            <li key={exercise.id} className="group relative flex items-stretch">
              <button
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => onSelectExercise(exercise.id)}
                className={`w-full text-left px-3.5 py-3 rounded-lg border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-600 ${
                  isSelected
                    ? 'bg-blue-50/80 border-blue-200 text-slate-900'
                    : 'bg-white border-transparent hover:bg-slate-50 hover:border-slate-200 text-slate-800'
                } ${!exercise.isDefault ? 'pr-10' : ''}`}
              >
                <div className="flex items-center gap-2.5">
                  <span
                    aria-hidden="true"
                    className={`w-7 h-7 rounded-md flex items-center justify-center font-mono text-sm font-bold shrink-0 ${
                      isSelected
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {symbol}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold truncate">
                      {exercise.title}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5 truncate">
                      {getOperationLabel(exercise.operation)} · {getNumberFormatLabel(exercise.numberFormat)}
                    </div>
                  </div>
                </div>
              </button>

              {!exercise.isDefault && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteExercise(exercise.id);
                  }}
                  title={`Remove ${exercise.title}`}
                  aria-label={`Remove ${exercise.title}`}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-red-600"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </aside>
  );
}
