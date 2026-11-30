import { useState } from 'react';
import { AddExerciseModal } from './components/AddExerciseModal';
import { ExerciseSidebar } from './components/ExerciseSidebar';
import { PracticeStage } from './components/PracticeStage';
import { ReportsPage } from './components/ReportsPage';
import { AppView, TopBar } from './components/TopBar';
import { Exercise, SessionRun } from './types/math';
import {
  clearSessionRuns,
  DEFAULT_DECIMAL_ADDITION_EXERCISE,
  loadExercises,
  loadSessionRuns,
  saveExercises,
  saveSessionRun,
} from './utils/storage';

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('practice');
  const [exercises, setExercises] = useState<Exercise[]>(() => loadExercises());
  const [selectedExerciseId, setSelectedExerciseId] = useState<string>(
    () => loadExercises()[0]?.id || DEFAULT_DECIMAL_ADDITION_EXERCISE.id
  );
  const [runs, setRuns] = useState<SessionRun[]>(() => loadSessionRuns());
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);

  const selectedExercise =
    exercises.find((ex) => ex.id === selectedExerciseId) ||
    exercises[0] ||
    DEFAULT_DECIMAL_ADDITION_EXERCISE;

  const handleSelectExercise = (id: string) => {
    setSelectedExerciseId(id);
    setActiveView('practice');
  };

  const handleCreateExercise = (newExercise: Exercise) => {
    const updated = [...exercises, newExercise];
    setExercises(updated);
    saveExercises(updated);
    setSelectedExerciseId(newExercise.id);
    setActiveView('practice');
  };

  const handleDeleteExercise = (id: string) => {
    const updated = exercises.filter((ex) => ex.id !== id);
    const safeList =
      updated.length > 0 ? updated : [DEFAULT_DECIMAL_ADDITION_EXERCISE];
    setExercises(safeList);
    saveExercises(safeList);
    if (selectedExerciseId === id) {
      setSelectedExerciseId(safeList[0].id);
    }
  };

  const handleSessionComplete = (run: SessionRun) => {
    const updatedRuns = saveSessionRun(run);
    setRuns(updatedRuns);
  };

  const handleClearRuns = () => {
    const cleared = clearSessionRuns();
    setRuns(cleared);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <TopBar
        activeView={activeView}
        onNavigate={setActiveView}
        onOpenAddExercise={() => setIsAddModalOpen(true)}
        runsCount={runs.length}
      />

      <main className="flex-1">
        {activeView === 'practice' ? (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex flex-col lg:flex-row items-start gap-6">
            <ExerciseSidebar
              exercises={exercises}
              selectedExerciseId={selectedExercise.id}
              onSelectExercise={handleSelectExercise}
              onOpenAddExercise={() => setIsAddModalOpen(true)}
              onDeleteExercise={handleDeleteExercise}
            />

            <PracticeStage
              exercise={selectedExercise}
              onSessionComplete={handleSessionComplete}
              onGoToReports={() => setActiveView('reports')}
            />
          </div>
        ) : (
          <ReportsPage
            runs={runs}
            exercises={exercises}
            onClearRuns={handleClearRuns}
            onGoToPractice={() => setActiveView('practice')}
          />
        )}
      </main>

      <AddExerciseModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onCreateExercise={handleCreateExercise}
      />
    </div>
  );
}
