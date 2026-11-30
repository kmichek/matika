import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  Delete,
  HelpCircle,
  Play,
  RotateCcw,
  SlidersHorizontal,
  XCircle,
} from 'lucide-react';
import {
  Exercise,
  MathTask,
  RangeOption,
  SessionRun,
  TaskAttemptRecord,
} from '../types/math';
import {
  checkTaskAnswer,
  formatClockTimer,
  formatDuration,
  generateTaskSet,
  getNumberFormatLabel,
  getOperationLabel,
  getOperationSymbol,
  getSampleExpressions,
} from '../utils/mathEngine';

interface PracticeStageProps {
  exercise: Exercise;
  onSessionComplete: (run: SessionRun) => void;
  onGoToReports: () => void;
}

type Step = 'setup' | 'active' | 'summary';
type DisplayMode = 'inline' | 'stacked';

const TASK_COUNT_PRESETS = [5, 10, 15, 20];
const RANGE_OPTIONS: { value: RangeOption; label: string; hint: string }[] = [
  { value: 10, label: '0 – 10', hint: 'Great for getting started' },
  { value: 50, label: '0 – 50', hint: 'Medium challenge' },
  { value: 100, label: '0 – 100', hint: 'Bigger numbers' },
];

export function PracticeStage({
  exercise,
  onSessionComplete,
  onGoToReports,
}: PracticeStageProps) {
  // Step 1 state
  const [step, setStep] = useState<Step>('setup');
  const [taskCount, setTaskCount] = useState<number>(10);
  const [customCountInput, setCustomCountInput] = useState<string>('10');
  const [rangeMax, setRangeMax] = useState<RangeOption>(10);

  // Step 2 state
  const [tasks, setTasks] = useState<MathTask[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [answerInput, setAnswerInput] = useState<string>('');
  const [displayMode, setDisplayMode] = useState<DisplayMode>('inline');
  const [feedback, setFeedback] = useState<{
    status: 'idle' | 'correct' | 'incorrect';
    message: string;
  }>({ status: 'idle', message: '' });
  const [currentTaskMistakes, setCurrentTaskMistakes] = useState<number>(0);
  const [currentWrongGuesses, setCurrentWrongGuesses] = useState<string[]>([]);
  const [attemptRecords, setAttemptRecords] = useState<TaskAttemptRecord[]>([]);
  const [totalMistakes, setTotalMistakes] = useState<number>(0);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);

  // Step 3 state
  const [completedRun, setCompletedRun] = useState<SessionRun | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  const sessionStartMsRef = useRef<number>(0);

  // Reset to Step 1 whenever the user selects a different exercise
  useEffect(() => {
    setStep('setup');
    setTasks([]);
    setCurrentIndex(0);
    setAnswerInput('');
    setFeedback({ status: 'idle', message: '' });
    setCurrentTaskMistakes(0);
    setCurrentWrongGuesses([]);
    setAttemptRecords([]);
    setTotalMistakes(0);
    setElapsedSeconds(0);
    setCompletedRun(null);
  }, [exercise.id]);

  // Live timer during active practice
  useEffect(() => {
    if (step !== 'active') return;
    const interval = window.setInterval(() => {
      setElapsedSeconds(Math.floor((Date.now() - sessionStartMsRef.current) / 1000));
    }, 250);
    return () => window.clearInterval(interval);
  }, [step]);

  // Auto-focus answer input when a new task loads
  useEffect(() => {
    if (step === 'active') {
      inputRef.current?.focus();
    }
  }, [step, currentIndex]);

  const startSession = () => {
    const safeCount = Math.min(50, Math.max(1, Number(taskCount) || 10));
    const generated = generateTaskSet(
      exercise.operation,
      exercise.numberFormat,
      rangeMax,
      safeCount
    );
    setTasks(generated);
    setCurrentIndex(0);
    setAnswerInput('');
    setFeedback({ status: 'idle', message: '' });
    setCurrentTaskMistakes(0);
    setCurrentWrongGuesses([]);
    setAttemptRecords([]);
    setTotalMistakes(0);
    setCompletedRun(null);
    sessionStartMsRef.current = Date.now();
    setElapsedSeconds(0);
    setStep('active');
  };

  const handleSelectPresetCount = (count: number) => {
    setTaskCount(count);
    setCustomCountInput(String(count));
  };

  const handleCustomCountChange = (val: string) => {
    setCustomCountInput(val);
    const parsed = parseInt(val, 10);
    if (!Number.isNaN(parsed) && parsed >= 1 && parsed <= 50) {
      setTaskCount(parsed);
    }
  };

  const currentTask = tasks[currentIndex];
  const symbol = getOperationSymbol(exercise.operation);

  const handleKeypadPress = (key: string) => {
    if (feedback.status === 'correct') return;
    if (key === 'clear') {
      setAnswerInput('');
      if (feedback.status === 'incorrect') {
        setFeedback({ status: 'idle', message: '' });
      }
      inputRef.current?.focus();
      return;
    }
    if (key === 'backspace') {
      setAnswerInput((prev) => prev.slice(0, -1));
      if (feedback.status === 'incorrect') {
        setFeedback({ status: 'idle', message: '' });
      }
      inputRef.current?.focus();
      return;
    }
    if (key === '.') {
      setAnswerInput((prev) => {
        if (prev.includes('.')) return prev;
        return prev === '' ? '0.' : `${prev}.`;
      });
      inputRef.current?.focus();
      return;
    }
    setAnswerInput((prev) => (prev.length < 10 ? `${prev}${key}` : prev));
    if (feedback.status === 'incorrect') {
      setFeedback({ status: 'idle', message: '' });
    }
    inputRef.current?.focus();
  };

  const handleAdvanceTask = () => {
    if (!currentTask || feedback.status !== 'correct') return;

    const taskRecord: TaskAttemptRecord = {
      taskExpression: `${currentTask.leftDisplay} ${symbol} ${currentTask.rightDisplay}`,
      expectedAnswer: currentTask.answerDisplay,
      mistakes: currentTaskMistakes,
      wrongGuesses: currentWrongGuesses,
    };

    const nextRecords = [...attemptRecords, taskRecord];

    if (currentIndex + 1 < tasks.length) {
      setAttemptRecords(nextRecords);
      setCurrentIndex((prev) => prev + 1);
      setAnswerInput('');
      setFeedback({ status: 'idle', message: '' });
      setCurrentTaskMistakes(0);
      setCurrentWrongGuesses([]);
    } else {
      // Finished all tasks — compute final duration & save run
      const finalDuration = Math.max(
        1,
        Math.round((Date.now() - sessionStartMsRef.current) / 1000)
      );
      const run: SessionRun = {
        id: `run-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        exerciseId: exercise.id,
        exerciseTitle: exercise.title,
        operation: exercise.operation,
        numberFormat: exercise.numberFormat,
        rangeMax,
        taskCount: tasks.length,
        mistakesCount: totalMistakes,
        durationSeconds: finalDuration,
        completedAt: new Date().toISOString(),
        tasks: nextRecords,
      };
      setAttemptRecords(nextRecords);
      setCompletedRun(run);
      setStep('summary');
      onSessionComplete(run);
    }
  };

  const handleCheckAnswer = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!currentTask) return;

    // If already answered correctly, pressing Enter advances to next task
    if (feedback.status === 'correct') {
      handleAdvanceTask();
      return;
    }

    const result = checkTaskAnswer(answerInput, currentTask);
    if (!result.valid) {
      setFeedback({
        status: 'incorrect',
        message: result.errorMessage || 'Please enter a valid number.',
      });
      return;
    }

    if (result.isCorrect) {
      setFeedback({
        status: 'correct',
        message: `Correct! ${currentTask.leftDisplay} ${symbol} ${currentTask.rightDisplay} = ${currentTask.answerDisplay}`,
      });
    } else {
      setTotalMistakes((prev) => prev + 1);
      setCurrentTaskMistakes((prev) => prev + 1);
      setCurrentWrongGuesses((prev) => [...prev, result.normalizedInput]);
      setFeedback({
        status: 'incorrect',
        message: `Incorrect — ${result.normalizedInput} is not right. Try again!`,
      });
      inputRef.current?.select();
    }
  };

  const getLearningHint = (): string => {
    if (exercise.numberFormat === 'decimal_tenths') {
      if (exercise.operation === 'add') {
        return 'Hint: Line up the decimal points. Add the tenths first, then carry 1 to the ones if tenths add up to 10 or more.';
      }
      if (exercise.operation === 'subtract') {
        return 'Hint: Line up the decimal points and subtract the tenths column first, borrowing 1 from the ones if needed.';
      }
    }
    if (exercise.operation === 'add') {
      return 'Hint: Add the ones digits first, then add the tens digits.';
    }
    if (exercise.operation === 'subtract') {
      return 'Hint: Check how far apart the two numbers are, or count up from the smaller number.';
    }
    return 'Hint: Take your time and double-check each digit.';
  };

  // ==================== STEP 1: SETUP ====================
  if (step === 'setup') {
    const samples = getSampleExpressions(exercise);

    return (
      <section className="flex-1 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col gap-8">
        {/* Exercise Header */}
        <div className="flex flex-col gap-3 pb-6 border-b border-slate-100">
          <div className="text-xs font-semibold text-blue-600">
            Step 1 of 3 · Choose Practice Settings
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 text-balance">
            {exercise.title}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-2xl">
            {exercise.description}
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-1 text-sm text-slate-500">
            <span>
              {getOperationLabel(exercise.operation)} · {getNumberFormatLabel(exercise.numberFormat)}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono text-slate-700 font-semibold tabular-nums">
              Examples: {samples.join(', ')}
            </span>
          </div>
        </div>

        {/* Settings Controls */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Number of tasks */}
          <div className="flex flex-col gap-3">
            <label className="text-sm font-semibold text-slate-900">
              1. Number of tasks
            </label>
            <p className="text-xs text-slate-500">
              How many problems would you like to solve in this session?
            </p>

            <div className="grid grid-cols-4 gap-2.5 pt-1">
              {TASK_COUNT_PRESETS.map((preset) => {
                const active = taskCount === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => handleSelectPresetCount(preset)}
                    className={`py-3 px-3 rounded-lg border font-display text-lg font-bold tabular-nums transition-colors cursor-pointer ${
                      active
                        ? 'bg-blue-600 border-blue-600 text-white'
                        : 'bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100'
                    }`}
                  >
                    {preset}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-3 pt-1">
              <label htmlFor="custom-task-count" className="text-xs font-medium text-slate-600 whitespace-nowrap">
                Or custom amount (1–50):
              </label>
              <input
                id="custom-task-count"
                type="number"
                min={1}
                max={50}
                value={customCountInput}
                onChange={(e) => handleCustomCountChange(e.target.value)}
                onBlur={() => {
                  const clamped = Math.min(50, Math.max(1, Number(customCountInput) || 10));
                  setTaskCount(clamped);
                  setCustomCountInput(String(clamped));
                }}
                className="w-20 px-3 py-1.5 text-sm font-mono font-semibold text-slate-900 bg-white border border-slate-300 rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
              />
            </div>
          </div>

          {/* Number Range */}
          <div className="flex flex-col gap-3">
            <span className="text-sm font-semibold text-slate-900">
              2. Number range
            </span>
            <p className="text-xs text-slate-500">
              Pick the size of numbers used in each task.
            </p>

            <div className="flex flex-col gap-2.5 pt-1">
              {RANGE_OPTIONS.map((opt) => {
                const active = rangeMax === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setRangeMax(opt.value)}
                    className={`w-full px-4 py-3 rounded-lg border text-left flex items-center justify-between transition-colors cursor-pointer ${
                      active
                        ? 'bg-blue-50 border-blue-600 text-slate-900'
                        : 'bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100'
                    }`}
                  >
                    <span className="font-display text-base font-bold tabular-nums">
                      {opt.label}
                    </span>
                    <span className={`text-xs ${active ? 'text-blue-700 font-medium' : 'text-slate-500'}`}>
                      {opt.hint}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Start CTA */}
        <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
          <div className="text-sm text-slate-600 tabular-nums">
            Ready: <strong className="text-slate-900">{taskCount} tasks</strong> in range{' '}
            <strong className="text-slate-900">0 – {rangeMax}</strong>
          </div>
          <button
            type="button"
            onClick={startSession}
            className="inline-flex items-center gap-2.5 px-6 py-3 text-base font-semibold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 rounded-lg transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            <Play className="w-4 h-4 fill-current" aria-hidden="true" />
            <span>Start Practice</span>
          </button>
        </div>
      </section>
    );
  }

  // ==================== STEP 2: ACTIVE PRACTICE ====================
  if (step === 'active' && currentTask) {
    const progressPercent = ((currentIndex + (feedback.status === 'correct' ? 1 : 0)) / tasks.length) * 100;
    const isLastTask = currentIndex + 1 === tasks.length;

    return (
      <section className="flex-1 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col gap-6">
        {/* Top Session Status Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-4">
            <h2 className="font-display text-lg font-bold text-slate-900">
              {exercise.title}
            </h2>
            <span className="text-sm font-medium text-slate-500 tabular-nums">
              Task {currentIndex + 1} of {tasks.length}
            </span>
          </div>

          <div className="flex items-center gap-5">
            <div className="flex items-center gap-1.5 text-sm font-mono font-semibold text-slate-700 tabular-nums">
              <Clock className="w-4 h-4 text-slate-400" aria-hidden="true" />
              <span>{formatClockTimer(elapsedSeconds)}</span>
            </div>

            <div className="text-sm font-medium text-slate-600 tabular-nums">
              Mistakes:{' '}
              <span className={totalMistakes > 0 ? 'font-bold text-red-600' : 'font-bold text-slate-900'}>
                {totalMistakes}
              </span>
            </div>

            {/* Inline vs Stacked Toggle */}
            <div className="hidden sm:flex items-center p-0.5 bg-slate-100 rounded-lg border border-slate-200">
              <button
                type="button"
                onClick={() => setDisplayMode('inline')}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  displayMode === 'inline'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Inline
              </button>
              <button
                type="button"
                onClick={() => setDisplayMode('stacked')}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  displayMode === 'stacked'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Stacked
              </button>
            </div>

            <button
              type="button"
              onClick={() => setStep('setup')}
              className="text-xs font-semibold text-slate-500 hover:text-slate-800 underline-offset-4 hover:underline cursor-pointer whitespace-nowrap"
            >
              Change Settings
            </button>
          </div>
        </div>

        {/* Clean Progress Track */}
        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden" aria-hidden="true">
          <div
            className="h-full bg-blue-600 transition-transform duration-200 origin-left"
            style={{ transform: `scaleX(${progressPercent / 100})` }}
          />
        </div>

        {/* Task Card & Answer Area */}
        <div className="max-w-xl w-full mx-auto py-4 flex flex-col items-center gap-6">
          {/* Task Prompt */}
          <div className="w-full py-8 px-6 rounded-xl bg-slate-50 border border-slate-200 flex flex-col items-center justify-center">
            {displayMode === 'inline' ? (
              <div className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 tabular-nums text-center">
                <span>{currentTask.leftDisplay}</span>
                <span className="mx-3 text-blue-600">{symbol}</span>
                <span>{currentTask.rightDisplay}</span>
                <span className="mx-3 text-slate-400">=</span>
                <span className="text-blue-600">
                  {feedback.status === 'correct' ? currentTask.answerDisplay : '?'}
                </span>
              </div>
            ) : (
              <div className="font-mono text-4xl sm:text-5xl font-bold text-slate-900 tabular-nums flex flex-col items-end min-w-[180px]">
                <div className="pr-1">{currentTask.leftDisplay}</div>
                <div className="flex items-center justify-between w-full border-b-4 border-slate-800 pb-2 mt-1">
                  <span className="text-blue-600 pr-4">{symbol}</span>
                  <span className="pr-1">{currentTask.rightDisplay}</span>
                </div>
                <div className="pt-2 pr-1 text-blue-600 min-h-[48px]">
                  {feedback.status === 'correct' ? currentTask.answerDisplay : '?'}
                </div>
              </div>
            )}
          </div>

          {/* Answer Form */}
          <div className="w-full flex flex-col sm:flex-row gap-3">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (feedback.status !== 'correct') {
                  handleCheckAnswer();
                }
              }}
              className="flex-1 flex"
            >
              <label htmlFor="task-answer-input" className="sr-only">
                Your answer
              </label>
              <input
                ref={inputRef}
                id="task-answer-input"
                type="text"
                inputMode="decimal"
                autoComplete="off"
                disabled={feedback.status === 'correct'}
                value={answerInput}
                onChange={(e) => {
                  setAnswerInput(e.target.value);
                  if (feedback.status === 'incorrect') {
                    setFeedback({ status: 'idle', message: '' });
                  }
                }}
                placeholder="Type your answer..."
                className={`w-full px-4 py-3.5 text-center font-mono text-2xl font-bold rounded-lg border bg-white text-slate-900 tabular-nums focus:outline-none focus:ring-2 ${
                  feedback.status === 'incorrect'
                    ? 'border-red-400 focus:ring-red-500'
                    : feedback.status === 'correct'
                      ? 'border-emerald-400 bg-emerald-50/40 text-emerald-800'
                      : 'border-slate-300 focus:ring-blue-600 focus:border-blue-600'
                }`}
              />
            </form>

            {feedback.status !== 'correct' ? (
              <button
                key="check-answer-btn"
                type="button"
                onClick={() => handleCheckAnswer()}
                className="px-6 py-3.5 text-base font-semibold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
              >
                Check Answer
              </button>
            ) : (
              <button
                key="next-task-btn"
                type="button"
                onClick={() => handleAdvanceTask()}
                autoFocus
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-base font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
              >
                <span>{isLastTask ? 'See Summary' : 'Next Task'}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Feedback Area directly BELOW the task (Green for correct, Red for incorrect) */}
          {feedback.status !== 'idle' && (
            <div
              role="status"
              aria-live="polite"
              className={`w-full px-4 py-3.5 rounded-lg border flex flex-col gap-1.5 ${
                feedback.status === 'correct'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-red-50 border-red-200 text-red-800'
              }`}
            >
              <div className="flex items-center gap-2.5 font-semibold text-sm sm:text-base">
                {feedback.status === 'correct' ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" aria-hidden="true" />
                ) : (
                  <XCircle className="w-5 h-5 text-red-600 shrink-0" aria-hidden="true" />
                )}
                <span>{feedback.message}</span>
              </div>
              {feedback.status === 'incorrect' && (
                <div className="flex items-start gap-2 pl-7 text-xs sm:text-sm text-red-700">
                  <HelpCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{getLearningHint()}</span>
                </div>
              )}
            </div>
          )}

          {/* Kid-friendly On-Screen Keypad */}
          <div className="w-full pt-2">
            <div className="grid grid-cols-4 gap-2 max-w-sm mx-auto">
              {['7', '8', '9'].map((digit) => (
                <button
                  key={digit}
                  type="button"
                  disabled={feedback.status === 'correct'}
                  onClick={() => handleKeypadPress(digit)}
                  className="h-12 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 active:bg-slate-200 disabled:opacity-40 font-mono text-xl font-semibold text-slate-900 transition-colors cursor-pointer"
                >
                  {digit}
                </button>
              ))}
              <button
                type="button"
                disabled={feedback.status === 'correct'}
                onClick={() => handleKeypadPress('backspace')}
                aria-label="Backspace"
                className="h-12 rounded-lg border border-slate-200 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 flex items-center justify-center text-slate-700 transition-colors cursor-pointer"
              >
                <Delete className="w-5 h-5" aria-hidden="true" />
              </button>

              {['4', '5', '6'].map((digit) => (
                <button
                  key={digit}
                  type="button"
                  disabled={feedback.status === 'correct'}
                  onClick={() => handleKeypadPress(digit)}
                  className="h-12 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 active:bg-slate-200 disabled:opacity-40 font-mono text-xl font-semibold text-slate-900 transition-colors cursor-pointer"
                >
                  {digit}
                </button>
              ))}
              <button
                type="button"
                disabled={feedback.status === 'correct'}
                onClick={() => handleKeypadPress('clear')}
                className="h-12 rounded-lg border border-slate-200 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
              >
                Clear
              </button>

              {['1', '2', '3'].map((digit) => (
                <button
                  key={digit}
                  type="button"
                  disabled={feedback.status === 'correct'}
                  onClick={() => handleKeypadPress(digit)}
                  className="h-12 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 active:bg-slate-200 disabled:opacity-40 font-mono text-xl font-semibold text-slate-900 transition-colors cursor-pointer"
                >
                  {digit}
                </button>
              ))}
              <button
                type="button"
                disabled={feedback.status === 'correct'}
                onClick={() => handleKeypadPress('.')}
                aria-label="Decimal point"
                className="h-12 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 active:bg-slate-200 disabled:opacity-40 font-mono text-2xl font-bold text-slate-900 transition-colors cursor-pointer"
              >
                .
              </button>

              <button
                type="button"
                disabled={feedback.status === 'correct'}
                onClick={() => handleKeypadPress('0')}
                className="col-span-2 h-12 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 active:bg-slate-200 disabled:opacity-40 font-mono text-xl font-semibold text-slate-900 transition-colors cursor-pointer"
              >
                0
              </button>
              <button
                type="button"
                onClick={() =>
                  feedback.status === 'correct' ? handleAdvanceTask() : handleCheckAnswer()
                }
                className={`col-span-2 h-12 rounded-lg text-sm font-semibold text-white transition-colors cursor-pointer ${
                  feedback.status === 'correct'
                    ? 'bg-emerald-600 hover:bg-emerald-700'
                    : 'bg-blue-600 hover:bg-blue-700'
                }`}
              >
                {feedback.status === 'correct'
                  ? isLastTask
                    ? 'Finish'
                    : 'Next →'
                  : 'Submit'}
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // ==================== STEP 3: SUMMARY ====================
  const summaryRun = completedRun;
  if (!summaryRun) return null;

  const firstTryCount = summaryRun.tasks.filter((t) => t.mistakes === 0).length;
  const accuracyPercent = Math.round((firstTryCount / summaryRun.taskCount) * 100);

  return (
    <section className="flex-1 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col gap-8">
      <div className="flex flex-col gap-2 pb-6 border-b border-slate-100">
        <div className="flex items-center gap-2 text-emerald-700 text-sm font-semibold">
          <Award className="w-5 h-5" aria-hidden="true" />
          <span>Session Complete</span>
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
          {summaryRun.mistakesCount === 0
            ? 'Fantastic work — zero mistakes!'
            : 'Great job finishing all tasks!'}
        </h1>
        <p className="text-sm text-slate-600">
          {summaryRun.exerciseTitle} · Range 0 – {summaryRun.rangeMax} · {summaryRun.taskCount} tasks saved to Reports
        </p>
      </div>

      {/* Key Summary Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
          <div className="text-xs font-medium text-slate-500">Mistakes Made</div>
          <div
            className={`font-display text-3xl font-bold mt-1 tabular-nums ${
              summaryRun.mistakesCount === 0 ? 'text-emerald-600' : 'text-slate-900'
            }`}
          >
            {summaryRun.mistakesCount}
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
          <div className="text-xs font-medium text-slate-500">Total Time</div>
          <div className="font-display text-3xl font-bold text-slate-900 mt-1 tabular-nums">
            {formatDuration(summaryRun.durationSeconds)}
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
          <div className="text-xs font-medium text-slate-500">Tasks Completed</div>
          <div className="font-display text-3xl font-bold text-slate-900 mt-1 tabular-nums">
            {summaryRun.taskCount}
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
          <div className="text-xs font-medium text-slate-500">First-Try Accuracy</div>
          <div className="font-display text-3xl font-bold text-blue-600 mt-1 tabular-nums">
            {accuracyPercent}%
          </div>
        </div>
      </div>

      {/* Task-by-task Review */}
      <div className="flex flex-col gap-3">
        <h2 className="font-display text-base font-semibold text-slate-900">
          Task Review
        </h2>
        <div className="border border-slate-200 rounded-xl divide-y divide-slate-100 overflow-hidden">
          {summaryRun.tasks.map((item, idx) => (
            <div
              key={`${item.taskExpression}-${idx}`}
              className="px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-sm bg-white"
            >
              <div className="flex items-center gap-3">
                <span className="text-xs font-mono text-slate-400 w-6 tabular-nums">
                  #{idx + 1}
                </span>
                <span className="font-mono font-semibold text-slate-900 tabular-nums">
                  {item.taskExpression} = {item.expectedAnswer}
                </span>
              </div>

              <div className="flex items-center gap-2">
                {item.mistakes === 0 ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                    First try
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700 tabular-nums">
                    <XCircle className="w-4 h-4 text-red-600" aria-hidden="true" />
                    {item.mistakes} {item.mistakes === 1 ? 'mistake' : 'mistakes'} (tried:{' '}
                    {item.wrongGuesses.join(', ')})
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Actions */}
      <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={startSession}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Practice Again</span>
          </button>
          <button
            type="button"
            onClick={() => setStep('setup')}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
            <span>Change Settings</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onGoToReports}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
        >
          <span>View All Reports</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
