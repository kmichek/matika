import React, { useState } from 'react';
import { X } from 'lucide-react';
import { Exercise, MathOperation, NumberFormat } from '../types/math';
import { getOperationSymbol, getSampleExpressions } from '../utils/mathEngine';

interface AddExerciseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateExercise: (exercise: Exercise) => void;
}

const OPERATIONS: { value: MathOperation; label: string; symbol: string }[] = [
  { value: 'add', label: 'Addition', symbol: '+' },
  { value: 'subtract', label: 'Subtraction', symbol: '−' },
  { value: 'multiply', label: 'Multiplication', symbol: '×' },
  { value: 'divide', label: 'Division', symbol: '÷' },
];

const NUMBER_FORMATS: { value: NumberFormat; label: string; detail: string }[] = [
  {
    value: 'decimal_tenths',
    label: 'Decimal numbers',
    detail: 'Numbers with tenths, like 2.3 and 1.9',
  },
  {
    value: 'whole',
    label: 'Whole numbers',
    detail: 'Standard counting numbers, like 14 and 27',
  },
];

export function AddExerciseModal({
  isOpen,
  onClose,
  onCreateExercise,
}: AddExerciseModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [operation, setOperation] = useState<MathOperation>('subtract');
  const [numberFormat, setNumberFormat] = useState<NumberFormat>('decimal_tenths');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const samples = getSampleExpressions({ operation, numberFormat });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setError('Please enter a name for the exercise.');
      return;
    }

    const newExercise: Exercise = {
      id: `ex-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: cleanTitle,
      description:
        description.trim() ||
        `Practice ${operation === 'add' ? 'adding' : operation === 'subtract' ? 'subtracting' : operation === 'multiply' ? 'multiplying' : 'dividing'} ${
          numberFormat === 'decimal_tenths' ? 'decimal numbers' : 'whole numbers'
        }.`,
      operation,
      numberFormat,
      isDefault: false,
      createdAt: new Date().toISOString(),
    };

    onCreateExercise(newExercise);
    setTitle('');
    setDescription('');
    setError('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-exercise-title"
    >
      <div className="w-full max-w-lg bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <h2 id="add-exercise-title" className="font-display text-lg font-semibold text-slate-900">
            Add New Exercise
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-5">
          <div>
            <label htmlFor="exercise-title" className="block text-sm font-semibold text-slate-800 mb-1.5">
              Exercise Name
            </label>
            <input
              id="exercise-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError('');
              }}
              placeholder="e.g. Subtracting Decimals or Times Tables"
              autoFocus
              className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
            />
            {error && <p className="text-xs font-medium text-red-600 mt-1.5">{error}</p>}
          </div>

          <div>
            <span className="block text-sm font-semibold text-slate-800 mb-2">
              Math Operation
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {OPERATIONS.map((op) => {
                const active = operation === op.value;
                return (
                  <button
                    key={op.value}
                    type="button"
                    onClick={() => setOperation(op.value)}
                    className={`px-3 py-2.5 rounded-lg border text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-blue-50 border-blue-600 text-blue-700'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span className="font-mono text-base">{getOperationSymbol(op.value)}</span>
                    <span>{op.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <span className="block text-sm font-semibold text-slate-800 mb-2">
              Number Type
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {NUMBER_FORMATS.map((fmt) => {
                const active = numberFormat === fmt.value;
                return (
                  <button
                    key={fmt.value}
                    type="button"
                    onClick={() => setNumberFormat(fmt.value)}
                    className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                      active
                        ? 'bg-blue-50 border-blue-600 text-slate-900'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <div className="text-sm font-semibold">{fmt.label}</div>
                    <div className="text-xs text-slate-500 mt-0.5">{fmt.detail}</div>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label htmlFor="exercise-desc" className="block text-sm font-semibold text-slate-800 mb-1.5">
              Short Note <span className="font-normal text-slate-400">(optional)</span>
            </label>
            <input
              id="exercise-desc"
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Line up the decimal points carefully"
              className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
            />
          </div>

          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
            <div className="text-xs font-semibold text-slate-500 mb-1.5">
              Example Tasks Preview
            </div>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1 font-mono text-base font-semibold text-slate-800 tabular-nums">
              {samples.map((sample) => (
                <span key={sample}>{sample}</span>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              Create Exercise
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
