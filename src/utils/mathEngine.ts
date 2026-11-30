import { Exercise, MathOperation, MathTask, NumberFormat, RangeOption } from '../types/math';

export function getOperationSymbol(op: MathOperation): string {
  switch (op) {
    case 'add':
      return '+';
    case 'subtract':
      return '−';
    case 'multiply':
      return '×';
    case 'divide':
      return '÷';
  }
}

export function getOperationLabel(op: MathOperation): string {
  switch (op) {
    case 'add':
      return 'Addition';
    case 'subtract':
      return 'Subtraction';
    case 'multiply':
      return 'Multiplication';
    case 'divide':
      return 'Division';
  }
}

export function getNumberFormatLabel(format: NumberFormat): string {
  return format === 'decimal_tenths' ? 'Decimals (tenths)' : 'Whole numbers';
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function roundTo(value: number, decimals: number): number {
  const factor = Math.pow(10, decimals);
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

function formatNumber(value: number, format: NumberFormat): string {
  if (format === 'whole') {
    return String(Math.round(value));
  }
  const rounded = roundTo(value, 2);
  // Show at least 1 decimal place for tenths exercises if needed, or clean representation
  if (Number.isInteger(rounded)) {
    return `${rounded}.0`;
  }
  // If second decimal place is 0, keep 1 decimal place (e.g., 4.2), else 2 (e.g., 2.45 for decimal multiply)
  const tenths = roundTo(value, 1);
  if (Math.abs(rounded - tenths) < 1e-9) {
    return tenths.toFixed(1);
  }
  return rounded.toFixed(2);
}

function randomDecimalTenth(maxVal: number, allowZero = false): number {
  const maxTenths = Math.max(1, maxVal * 10);
  const minTenths = allowZero ? 0 : 1;
  const tenths = randomInt(minTenths, maxTenths);
  return tenths / 10;
}

function generateSingleTask(
  operation: MathOperation,
  numberFormat: NumberFormat,
  rangeMax: RangeOption,
  index: number
): MathTask {
  let left = 0;
  let right = 0;
  let expected = 0;

  if (numberFormat === 'decimal_tenths') {
    if (operation === 'add') {
      // Keep operands clean like 2.3 + 1.9, 5.2 + 0.1, 8.8 + 1.6 within 0 - rangeMax
      const safeMax = rangeMax;
      left = randomDecimalTenth(safeMax, false);
      right = randomDecimalTenth(safeMax, false);
      // Use integer tenths math to avoid floating point inaccuracy
      expected = (Math.round(left * 10) + Math.round(right * 10)) / 10;
    } else if (operation === 'subtract') {
      const a = randomDecimalTenth(rangeMax, false);
      const b = randomDecimalTenth(rangeMax, false);
      left = Math.max(a, b);
      right = Math.min(a, b);
      if (left === right && left < rangeMax) {
        left = roundTo(left + 0.3, 1);
      }
      expected = (Math.round(left * 10) - Math.round(right * 10)) / 10;
    } else if (operation === 'multiply') {
      // Elementary-friendly decimal multiplication: decimal tenths x single-digit whole or small decimal
      const factorMax = rangeMax === 10 ? 5 : rangeMax === 50 ? 9 : 12;
      left = randomDecimalTenth(Math.min(rangeMax, 20), false);
      right = randomInt(1, factorMax);
      expected = roundTo((Math.round(left * 10) * right) / 10, 1);
    } else {
      // Clean division producing a tenths decimal quotient
      const divisor = randomInt(2, 9);
      const quotientMaxTenths = Math.min(rangeMax * 10, 120);
      const quotient = randomInt(2, Math.floor(quotientMaxTenths / divisor)) / 10;
      left = roundTo((Math.round(quotient * 10) * divisor) / 10, 1);
      right = divisor;
      expected = quotient;
    }
  } else {
    // Whole numbers
    if (operation === 'add') {
      left = randomInt(1, rangeMax);
      right = randomInt(1, rangeMax);
      expected = left + right;
    } else if (operation === 'subtract') {
      const a = randomInt(1, rangeMax);
      const b = randomInt(1, rangeMax);
      left = Math.max(a, b);
      right = Math.min(a, b);
      expected = left - right;
    } else if (operation === 'multiply') {
      const maxFactor = rangeMax === 10 ? 10 : rangeMax === 50 ? 12 : 15;
      left = randomInt(1, maxFactor);
      right = randomInt(1, maxFactor);
      expected = left * right;
    } else {
      const maxDivisor = rangeMax === 10 ? 5 : 12;
      const divisor = randomInt(2, maxDivisor);
      const maxQuotient = Math.max(2, Math.floor(rangeMax / divisor));
      const quotient = randomInt(1, maxQuotient);
      left = divisor * quotient;
      right = divisor;
      expected = quotient;
    }
  }

  const leftDisplay = formatNumber(left, numberFormat);
  const rightDisplay =
    operation === 'multiply' && numberFormat === 'decimal_tenths'
      ? String(right)
      : operation === 'divide' && numberFormat === 'decimal_tenths'
        ? String(right)
        : formatNumber(right, numberFormat);

  const answerDisplay =
    numberFormat === 'whole'
      ? String(Math.round(expected))
      : Number.isInteger(roundTo(expected, 2))
        ? `${roundTo(expected, 2)}.0`
        : String(roundTo(expected, 2));

  return {
    id: `task-${index}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    left,
    right,
    operation,
    numberFormat,
    expectedAnswer: expected,
    leftDisplay,
    rightDisplay,
    answerDisplay,
  };
}

export function generateTaskSet(
  operation: MathOperation,
  numberFormat: NumberFormat,
  rangeMax: RangeOption,
  count: number
): MathTask[] {
  const tasks: MathTask[] = [];
  let previousSignature = '';

  for (let i = 0; i < count; i++) {
    let candidate = generateSingleTask(operation, numberFormat, rangeMax, i);
    let attempts = 0;
    while (
      `${candidate.leftDisplay}${candidate.operation}${candidate.rightDisplay}` === previousSignature &&
      attempts < 8
    ) {
      candidate = generateSingleTask(operation, numberFormat, rangeMax, i);
      attempts++;
    }
    previousSignature = `${candidate.leftDisplay}${candidate.operation}${candidate.rightDisplay}`;
    tasks.push(candidate);
  }

  return tasks;
}

export function checkTaskAnswer(
  rawInput: string,
  task: MathTask
): { valid: boolean; isCorrect: boolean; normalizedInput: string; errorMessage?: string } {
  const trimmed = rawInput.trim().replace(',', '.');
  if (!trimmed) {
    return {
      valid: false,
      isCorrect: false,
      normalizedInput: '',
      errorMessage: 'Please enter an answer first.',
    };
  }

  // Strict numeric format check (optional leading minus, digits, optional single decimal point)
  if (!/^-?\d*(\.\d+)?$/.test(trimmed) || trimmed === '.' || trimmed === '-') {
    return {
      valid: false,
      isCorrect: false,
      normalizedInput: trimmed,
      errorMessage: 'Please enter a valid number (for example: 4.2).',
    };
  }

  const numericValue = Number(trimmed);
  if (!Number.isFinite(numericValue)) {
    return {
      valid: false,
      isCorrect: false,
      normalizedInput: trimmed,
      errorMessage: 'Please enter a valid number.',
    };
  }

  // Compare using integer hundredths to completely eliminate float precision issues
  const userHundredths = Math.round(numericValue * 100);
  const expectedHundredths = Math.round(task.expectedAnswer * 100);

  return {
    valid: true,
    isCorrect: userHundredths === expectedHundredths,
    normalizedInput: trimmed,
  };
}

export function formatDuration(totalSeconds: number): string {
  const safeSeconds = Math.max(0, Math.round(totalSeconds));
  const mins = Math.floor(safeSeconds / 60);
  const secs = safeSeconds % 60;
  if (mins === 0) {
    return `${secs}s`;
  }
  return `${mins}m ${secs.toString().padStart(2, '0')}s`;
}

export function formatClockTimer(totalSeconds: number): string {
  const safeSeconds = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safeSeconds / 60);
  const secs = safeSeconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

export function getSampleExpressions(exercise: Pick<Exercise, 'operation' | 'numberFormat'>): string[] {
  if (exercise.operation === 'add' && exercise.numberFormat === 'decimal_tenths') {
    return ['2.3 + 1.9', '5.2 + 0.1', '8.8 + 1.6'];
  }
  if (exercise.operation === 'subtract' && exercise.numberFormat === 'decimal_tenths') {
    return ['4.7 − 1.9', '8.5 − 3.2', '9.1 − 0.6'];
  }
  if (exercise.operation === 'multiply' && exercise.numberFormat === 'decimal_tenths') {
    return ['2.4 × 3', '1.5 × 4', '3.2 × 2'];
  }
  if (exercise.operation === 'divide' && exercise.numberFormat === 'decimal_tenths') {
    return ['4.8 ÷ 2', '7.5 ÷ 3', '6.4 ÷ 4'];
  }
  if (exercise.operation === 'add') {
    return ['14 + 27', '8 + 19', '35 + 12'];
  }
  if (exercise.operation === 'subtract') {
    return ['34 − 16', '50 − 23', '19 − 7'];
  }
  if (exercise.operation === 'multiply') {
    return ['6 × 7', '8 × 9', '12 × 4'];
  }
  return ['36 ÷ 6', '48 ÷ 8', '54 ÷ 9'];
}
