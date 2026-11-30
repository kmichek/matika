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

export const DEFAULT_DECIMAL_SUBTRACTION_EXERCISE: Exercise = {
  id: 'subtracting-decimals',
  title: 'Subtracting Decimals',
  description: 'Practice subtracting decimal numbers by lining up the decimal points and tenths.',
  operation: 'subtract',
  numberFormat: 'decimal_tenths',
  isDefault: true,
  createdAt: '2026-01-01T00:00:01.000Z',
};

const DEFAULT_EXERCISES: Exercise[] = [
  DEFAULT_DECIMAL_ADDITION_EXERCISE,
  DEFAULT_DECIMAL_SUBTRACTION_EXERCISE,
];

export function loadExercises(): Exercise[] {
  try {
    const raw = localStorage.getItem(EXERCISES_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(EXERCISES_STORAGE_KEY, JSON.stringify(DEFAULT_EXERCISES));
      return [...DEFAULT_EXERCISES];
    }
    const parsed = JSON.parse(raw) as Exercise[];
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return [...DEFAULT_EXERCISES];
    }
    // Always keep Adding Decimals first and Subtracting Decimals second
    const defaultIds = new Set(DEFAULT_EXERCISES.map((ex) => ex.id));
    const customExercises = parsed.filter((ex) => !defaultIds.has(ex.id));
    const merged = [...DEFAULT_EXERCISES, ...customExercises];
    if (merged.length !== parsed.length) {
      localStorage.setItem(EXERCISES_STORAGE_KEY, JSON.stringify(merged));
    }
    return merged;
  } catch {
    return [...DEFAULT_EXERCISES];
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
