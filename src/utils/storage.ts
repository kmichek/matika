import { Exercise, SessionRun } from '../types/math';

const EXERCISES_STORAGE_KEY = 'brightmath_exercises_v1';
const RUNS_STORAGE_KEY = 'brightmath_runs_v1';

export const DEFAULT_DECIMAL_ADDITION_EXERCISE: Exercise = {
  id: 'adding-decimals',
  title: 'Adding Decimals',
  description: 'Practice adding decimal numbers by lining up the decimal points and tenths.',
  operation: 'add',
  numberFormat: 'decimal_tenths',
  isDefault: true,
  createdAt: '2026-01-01T00:00:00.000Z',
};

export function loadExercises(): Exercise[] {
  try {
    const raw = localStorage.getItem(EXERCISES_STORAGE_KEY);
    if (!raw) {
      const initial = [DEFAULT_DECIMAL_ADDITION_EXERCISE];
      localStorage.setItem(EXERCISES_STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw) as Exercise[];
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return [DEFAULT_DECIMAL_ADDITION_EXERCISE];
    }
    // Always keep Adding Decimals as the first exercise
    const hasDefault = parsed.some((ex) => ex.id === DEFAULT_DECIMAL_ADDITION_EXERCISE.id);
    if (!hasDefault) {
      return [DEFAULT_DECIMAL_ADDITION_EXERCISE, ...parsed];
    }
    const defaultEx = parsed.find((ex) => ex.id === DEFAULT_DECIMAL_ADDITION_EXERCISE.id)!;
    const rest = parsed.filter((ex) => ex.id !== DEFAULT_DECIMAL_ADDITION_EXERCISE.id);
    return [defaultEx, ...rest];
  } catch {
    return [DEFAULT_DECIMAL_ADDITION_EXERCISE];
  }
}

export function saveExercises(exercises: Exercise[]): void {
  try {
    localStorage.setItem(EXERCISES_STORAGE_KEY, JSON.stringify(exercises));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadSessionRuns(): SessionRun[] {
  try {
    const raw = localStorage.getItem(RUNS_STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw) as SessionRun[];
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.sort(
      (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
    );
  } catch {
    return [];
  }
}

export function saveSessionRun(run: SessionRun): SessionRun[] {
  const existing = loadSessionRuns();
  const updated = [run, ...existing];
  try {
    localStorage.setItem(RUNS_STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota errors gracefully
  }
  return updated;
}

export function clearSessionRuns(): SessionRun[] {
  try {
    localStorage.removeItem(RUNS_STORAGE_KEY);
  } catch {
    // Ignore
  }
  return [];
}
