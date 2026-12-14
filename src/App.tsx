import { useCallback, useEffect, useState } from 'react';
import { AlumnosView } from './components/AlumnosView';
import { CrearRubricaView } from './components/CrearRubricaView';
import { EvaluarView } from './components/EvaluarView';
import { FeedbackToast } from './components/FeedbackToast';
import { InicioView } from './components/InicioView';
import { OfflineIndicator } from './components/OfflineIndicator';
import { ResultadosView } from './components/ResultadosView';
import { Sidebar } from './components/Sidebar';
import { INITIAL_RESULTS, INITIAL_RUBRICS, INITIAL_STUDENTS } from './data/seedData';
import type {
  AppPage,
  EvaluationResult,
  Rubric,
  Student,
  ToastMessage,
} from './types/rubriclass';
import { loadFromStorage, saveToStorage } from './utils/storage';

export default function App() {
  const [activePage, setActivePage] = useState<AppPage>('inicio');

  const [rubrics, setRubrics] = useState<Rubric[]>(() =>
    loadFromStorage('rubrics', INITIAL_RUBRICS),
  );
  const [students, setStudents] = useState<Student[]>(() =>
    loadFromStorage('students', INITIAL_STUDENTS),
  );
  const [results, setResults] = useState<EvaluationResult[]>(() =>
    loadFromStorage('results', INITIAL_RESULTS),
  );

  const [selectedRubricId, setSelectedRubricId] = useState<string>(
    () => rubrics[0]?.id ?? INITIAL_RUBRICS[0].id,
  );
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    saveToStorage('rubrics', rubrics);
  }, [rubrics]);

  useEffect(() => {
    saveToStorage('students', students);
  }, [students]);

  useEffect(() => {
    saveToStorage('results', results);
  }, [results]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback(
    (
      type: 'success' | 'error' | 'info',
      title: string,
      description?: string,
      actionLabel?: string,
      onAction?: () => void,
    ) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { id, type, title, description, actionLabel, onAction }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4500);
    },
    [],
  );

  const handleNavigate = (page: AppPage) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveRubric = (rubric: Rubric) => {
    setRubrics((prev) => {
      const exists = prev.some((r) => r.id === rubric.id);
      if (exists) {
        return prev.map((r) => (r.id === rubric.id ? rubric : r));
      }
      return [rubric, ...prev];
    });
    setSelectedRubricId(rubric.id);
  };

  const handleDeleteRubric = (id: string) => {
    setRubrics((prev) => {
      const next = prev.filter((r) => r.id !== id);
      if (selectedRubricId === id && next[0]) {
        setSelectedRubricId(next[0].id);
      }
      return next;
    });
  };

  const handleUseRubricForEvaluation = (id: string) => {
    setSelectedRubricId(id);
    handleNavigate('evaluar');
  };

  const handleSaveEvaluation = (result: EvaluationResult) => {
    setResults((prev) => [result, ...prev]);

    // Sync student record if name matches, or add student automatically if not in roster
    const normalized = result.studentName.trim().toLowerCase();
    setStudents((prev) => {
      const matchIndex = prev.findIndex(
        (s) => `${s.firstName} ${s.lastName}`.trim().toLowerCase() === normalized,
      );
      if (matchIndex >= 0) {
        return prev.map((s, idx) => (idx === matchIndex ? { ...s, grade: result.grade } : s));
      }
      const parts = result.studentName.trim().split(/\s+/);
      const firstName = parts[0] ?? result.studentName;
      const lastName = parts.slice(1).join(' ') || '—';
      return [
        {
          id: `stu-${Date.now()}`,
          firstName,
          lastName,
          grade: result.grade,
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ];
    });
  };

  const handleDeleteResult = (id: string) => {
    setResults((prev) => prev.filter((r) => r.id !== id));
  };

  const handleAddStudent = (student: Student) => {
    setStudents((prev) => [student, ...prev]);
  };

  const handleDeleteStudent = (id: string) => {
    setStudents((prev) => prev.filter((s) => s.id !== id));
  };

  const handleExportBackup = () => {
    const payload = {
      app: 'RubriClass',
      exportedAt: new Date().toISOString(),
      rubrics,
      students,
      results,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `rubriclass-respaldo-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    notify('success', 'Respaldo descargado', 'Se exportaron tus rúbricas, alumnos y resultados.');
  };

  return (
    <div className="min-h-screen bg-[#F5F4FB] text-[#171738]">
      <Sidebar
        activePage={activePage}
        onNavigate={handleNavigate}
        rubricsCount={rubrics.length}
        studentsCount={students.length}
        onExportBackup={handleExportBackup}
      />

      <main className="lg:pl-[248px] min-h-screen">
        {activePage === 'inicio' && (
          <InicioView
            onNavigate={handleNavigate}
            rubricsCount={rubrics.length}
            evaluationsCount={results.length}
            studentsCount={students.length}
          />
        )}

        {activePage === 'crear' && (
          <CrearRubricaView
            rubrics={rubrics}
            onSaveRubric={handleSaveRubric}
            onDeleteRubric={handleDeleteRubric}
            onUseRubricForEvaluation={handleUseRubricForEvaluation}
            onNotify={notify}
          />
        )}

        {activePage === 'evaluar' && (
          <EvaluarView
            rubrics={rubrics}
            students={students}
            selectedRubricId={selectedRubricId}
            onSelectRubric={setSelectedRubricId}
            onSaveEvaluation={handleSaveEvaluation}
            onGoToResults={() => handleNavigate('resultados')}
            onNotify={notify}
          />
        )}

        {activePage === 'resultados' && (
          <ResultadosView
            results={results}
            studentsCount={students.length}
            onDeleteResult={handleDeleteResult}
            onNotify={notify}
          />
        )}

        {activePage === 'alumnos' && (
          <AlumnosView
            students={students}
            onAddStudent={handleAddStudent}
            onDeleteStudent={handleDeleteStudent}
            onNotify={notify}
          />
        )}
      </main>

      <FeedbackToast toasts={toasts} onDismiss={dismissToast} />
      <OfflineIndicator />
    </div>
  );
}
