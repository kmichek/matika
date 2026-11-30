export type MathOperation = 'add' | 'subtract' | 'multiply' | 'divide';

export type NumberFormat = 'decimal_tenths' | 'whole';

export type RangeOption = 10 | 50 | 100;

export interface Exercise {
  id: string;
  title: string;
  description: string;
  operation: MathOperation;
  numberFormat: NumberFormat;
  isDefault?: boolean;
  createdAt: string;
}

export interface MathTask {
  id: string;
  left: number;
  right: number;
  operation: MathOperation;
  numberFormat: NumberFormat;
  expectedAnswer: number;
  leftDisplay: string;
  rightDisplay: string;
  answerDisplay: string;
}

export interface TaskAttemptRecord {
  taskExpression: string;
  expectedAnswer: string;
  mistakes: number;
  wrongGuesses: string[];
}

export interface SessionRun {
  id: string;
  exerciseId: string;
  exerciseTitle: string;
  operation: MathOperation;
  numberFormat: NumberFormat;
  rangeMax: RangeOption;
  taskCount: number;
  mistakesCount: number;
  durationSeconds: number;
  completedAt: string;
  tasks: TaskAttemptRecord[];
}
