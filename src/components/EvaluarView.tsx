import { useEffect, useMemo, useState } from 'react';
import { Check, RotateCcw, Star, UserCheck } from 'lucide-react';
import type { EvaluationResult, Rubric, Student } from '../types/rubriclass';
import { formatCurrentDateES, getRubricMaxPoints } from '../utils/storage';

interface EvaluarViewProps {
  rubrics: Rubric[];
  students: Student[];
  selectedRubricId: string;
  onSelectRubric: (id: string) => void;
  onSaveEvaluation: (result: EvaluationResult) => void;
  onGoToResults: () => void;
  onNotify: (
    type: 'success' | 'error' | 'info',
    title: string,
    description?: string,
    actionLabel?: string,
    onAction?: () => void,
  ) => void;
}

export function EvaluarView({
  rubrics,
  students,
  selectedRubricId,
  onSelectRubric,
  onSaveEvaluation,
  onGoToResults,
  onNotify,
}: EvaluarViewProps) {
  const activeRubric = useMemo(
    () => rubrics.find((r) => r.id === selectedRubricId) ?? rubrics[0],
    [rubrics, selectedRubricId],
  );

  const [studentName, setStudentName] = useState('');
  const [comments, setComments] = useState('');
  /** Map of criterionId -> selected levelId */
  const [selections, setSelections] = useState<Record<string, string>>({});

  useEffect(() => {
    setSelections({});
  }, [activeRubric?.id]);

  if (!activeRubric) {
    return (
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-12">
        <div className="bg-white rounded-2xl p-10 text-center border border-[#E6E2F5]">
          <p className="text-[#5C5775]">No hay rúbricas disponibles. Crea una primero.</p>
        </div>
      </div>
    );
  }

  const maxPoints = getRubricMaxPoints(activeRubric.levels, activeRubric.criteria.length);
  const maxPerCriterion = activeRubric.levels.reduce(
    (max, lvl) => (lvl.points > max ? lvl.points : max),
    0,
  );

  const currentTotal = activeRubric.criteria.reduce((sum, criterion) => {
    const selectedLevelId = selections[criterion.id];
    const lvl = activeRubric.levels.find((l) => l.id === selectedLevelId);
    return sum + (lvl ? lvl.points : 0);
  }, 0);

  const progressPct = maxPoints > 0 ? Math.min(100, (currentTotal / maxPoints) * 100) : 0;
  const computedGrade = maxPoints > 0 ? Number(((currentTotal / maxPoints) * 10).toFixed(1)) : 0;
  const answeredCount = activeRubric.criteria.filter((c) => Boolean(selections[c.id])).length;

  const handleSelectOption = (criterionId: string, levelId: string) => {
    setSelections((prev) => ({
      ...prev,
      [criterionId]: levelId,
    }));
  };

  const handleReset = () => {
    setSelections({});
    setComments('');
    onNotify('info', 'Evaluación reiniciada', 'Se limpiaron las selecciones actuales.');
  };

  const handleFinalize = () => {
    const trimmedStudent = studentName.trim();
    if (!trimmedStudent) {
      onNotify(
        'error',
        'Falta el nombre del alumno',
        'Escribe o selecciona el nombre del alumno antes de guardar la evaluación.',
      );
      return;
    }

    if (answeredCount < activeRubric.criteria.length) {
      onNotify(
        'error',
        'Faltan criterios por calificar',
        `Has seleccionado ${answeredCount} de ${activeRubric.criteria.length} criterios.`,
      );
      return;
    }

    const criteriaScores = activeRubric.criteria.map((criterion) => {
      const selectedLevel = activeRubric.levels.find((l) => l.id === selections[criterion.id]);
      return {
        criterionId: criterion.id,
        criterionName: criterion.name,
        levelName: selectedLevel?.name ?? 'Sin nivel',
        pointsEarned: selectedLevel?.points ?? 0,
        maxPoints: maxPerCriterion,
      };
    });

    const newResult: EvaluationResult = {
      id: `res-${Date.now()}`,
      studentName: trimmedStudent,
      rubricId: activeRubric.id,
      rubricTitle: activeRubric.title,
      date: formatCurrentDateES(),
      pointsEarned: currentTotal,
      maxPoints,
      grade: computedGrade,
      passed: computedGrade >= 6,
      criteriaScores,
      comments: comments.trim() || 'Sin comentarios adicionales.',
    };

    onSaveEvaluation(newResult);
    setSelections({});
    setStudentName('');
    setComments('');

    onNotify(
      'success',
      'Evaluación guardada',
      `${trimmedStudent}: ${currentTotal} / ${maxPoints} pts (Calificación ${computedGrade.toFixed(1)}).`,
      'Ver en Resultados',
      onGoToResults,
    );
  };

  return (
    <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10 py-8 lg:py-10 space-y-6">
      {/* Header */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#171738] tracking-tight">
            Evaluar
          </h2>
          <p className="text-[#5C5790] text-base sm:text-lg mt-1">
            Selecciona el nivel correspondiente para cada criterio.
          </p>
        </div>

        <button
          type="button"
          onClick={handleFinalize}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-br from-[#6754BD] to-[#5040A0] text-white text-sm font-semibold shadow-md shadow-[#5040A0]/20 hover:translate-y-[-1px] transition-all cursor-pointer whitespace-nowrap shrink-0"
        >
          <Check className="w-4 h-4" aria-hidden="true" />
          <span>Finalizar evaluación</span>
        </button>
      </header>

      {/* Rubric & Student Selection Card */}
      <section className="bg-white rounded-2xl p-6 border border-[#E6E2F5] shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
        <div className="lg:col-span-4">
          <label htmlFor="select-rubric" className="block text-xs font-semibold text-[#6754BD] mb-1.5">
            Rúbrica activa
          </label>
          <select
            id="select-rubric"
            value={activeRubric.id}
            onChange={(e) => onSelectRubric(e.target.value)}
            className="w-full h-11 border border-[#D3CFE5] rounded-xl px-3.5 text-sm font-semibold text-[#171738] bg-white focus:outline-none focus:border-[#6754BD]"
          >
            {rubrics.map((r) => (
              <option key={r.id} value={r.id}>
                {r.title} ({r.subject})
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-4 space-y-0.5">
          <h3 className="font-display text-lg font-bold text-[#171738]">{activeRubric.title}</h3>
          <p className="text-sm text-[#6B6682]">
            Materia: {activeRubric.subject} · {activeRubric.criteria.length} criterios
          </p>
        </div>

        <div className="lg:col-span-4">
          <label htmlFor="eval-student" className="block text-sm font-semibold text-[#2E2A52] mb-1.5">
            Alumno
          </label>
          <div className="relative">
            <UserCheck
              className="w-4 h-4 text-[#6754BD] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="eval-student"
              type="text"
              list="alumnos-sugeridos"
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              placeholder="Nombre del alumno"
              className="w-full h-11 border border-[#D3CFE5] rounded-xl pl-10 pr-4 text-sm text-[#171738] bg-white focus:outline-none focus:border-[#6754BD]"
            />
            <datalist id="alumnos-sugeridos">
              {students.map((stu) => (
                <option key={stu.id} value={`${stu.firstName} ${stu.lastName}`} />
              ))}
            </datalist>
          </div>
        </div>
      </section>

      {/* Evaluation Matrix */}
      <section className="bg-white rounded-2xl p-6 border border-[#E6E2F5] shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2">
              <Star className="w-5 h-5 text-[#6754BD]" aria-hidden="true" />
              <h3 className="font-display text-xl font-bold text-[#171738]">Matriz de evaluación</h3>
            </div>
            <p className="text-sm text-[#6B6682] mt-0.5">
              Selecciona una opción en cada criterio ({answeredCount} de {activeRubric.criteria.length}{' '}
              completados).
            </p>
          </div>

          <div className="bg-[#EFEBFD] border border-[#C5B8EE] text-[#5947AA] px-4 py-2.5 rounded-xl font-semibold text-sm flex items-baseline gap-1.5 shrink-0">
            <span className="font-mono-num text-2xl font-bold">{currentTotal}</span>
            <span className="font-mono-num">/ {maxPoints} pts</span>
          </div>
        </div>

        <div className="overflow-x-auto border border-[#D4CFE5] rounded-xl">
          <div
            className="min-w-[820px]"
            style={{
              display: 'grid',
              gridTemplateColumns: `1.5fr repeat(${activeRubric.levels.length}, minmax(120px, 1fr))`,
            }}
          >
            {/* Header Row */}
            <div className="bg-[#E5E0FA] px-4 py-3.5 font-bold text-sm text-[#2B254F] border-b border-r border-[#CFC9E2]">
              Criterio
            </div>
            {activeRubric.levels.map((lvl, idx) => (
              <div
                key={lvl.id}
                className={`bg-[#E5E0FA] px-3 py-3.5 text-center font-bold text-sm text-[#2B254F] border-b border-[#CFC9E2] ${
                  idx < activeRubric.levels.length - 1 ? 'border-r' : ''
                }`}
              >
                <div>{lvl.name}</div>
                <div className="text-xs font-mono-num font-semibold text-[#5B46B6] mt-0.5">
                  {lvl.points} {lvl.points === 1 ? 'pt' : 'pts'}
                </div>
              </div>
            ))}

            {/* Criterion Rows */}
            {activeRubric.criteria.map((criterion) => (
              <div key={criterion.id} className="contents">
                <div className="p-4 border-t border-r border-[#E4E0F0] bg-[#FCFBFF] flex flex-col justify-center">
                  <span className="font-bold text-sm text-[#171738]">{criterion.name}</span>
                  {criterion.description && (
                    <span className="text-xs text-[#6B6682] mt-1 leading-relaxed">
                      {criterion.description}
                    </span>
                  )}
                </div>

                {activeRubric.levels.map((lvl, idx) => {
                  const isChecked = selections[criterion.id] === lvl.id;
                  const descriptor = criterion.descriptors[lvl.id];

                  return (
                    <button
                      key={lvl.id}
                      type="button"
                      onClick={() => handleSelectOption(criterion.id, lvl.id)}
                      aria-pressed={isChecked}
                      title={descriptor || `${lvl.name} (${lvl.points} pts)`}
                      className={`p-3 border-t border-[#E4E0F0] flex flex-col items-center justify-center gap-1.5 text-center transition-colors cursor-pointer ${
                        idx < activeRubric.levels.length - 1 ? 'border-r' : ''
                      } ${isChecked ? 'bg-[#F4F0FF]' : 'bg-white hover:bg-[#FAF9FF]'}`}
                    >
                      <span
                        className={`w-full max-w-[96px] py-2 px-2.5 rounded-lg border text-xs font-bold font-mono-num transition-all ${
                          isChecked
                            ? 'bg-[#6754BD] border-[#5947AA] text-white shadow-sm'
                            : 'bg-[#FAF9FF] border-[#D2CDE2] text-[#5E5970]'
                        }`}
                      >
                        {lvl.points} {lvl.points === 1 ? 'pt' : 'pts'}
                      </span>
                      {descriptor && (
                        <span className="text-[11px] leading-snug text-[#6B6682] line-clamp-2 px-1">
                          {descriptor}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {/* Comments Field */}
        <div className="mt-5">
          <label htmlFor="eval-comments" className="block text-sm font-semibold text-[#2E2A52] mb-1.5">
            Comentarios para el alumno (opcional)
          </label>
          <textarea
            id="eval-comments"
            value={comments}
            onChange={(e) => setComments(e.target.value)}
            rows={2}
            placeholder="Escribe observaciones sobre el desempeño o áreas de mejora..."
            className="w-full border border-[#D3CFE5] rounded-xl p-3 text-sm text-[#171738] bg-white resize-y focus:outline-none focus:border-[#6754BD]"
          />
        </div>
      </section>

      {/* Live Result Bar */}
      <section className="bg-[#EAE4FF] border border-[#C3B4EE] rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
          <span className="text-sm font-semibold text-[#4B4275]">Resultado actual</span>
          <div className="flex items-baseline gap-4 font-mono-num">
            <strong className="text-xl text-[#5947AA]">
              {currentTotal} / {maxPoints} puntos
            </strong>
            <span className="text-sm font-semibold text-[#4B4275]">
              Calificación estimada: {computedGrade.toFixed(1)}
            </span>
          </div>
        </div>

        <div className="h-3 bg-[#D5CEF0] rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#8872E9] to-[#5947AA] rounded-full transition-all duration-200"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </section>

      {/* Actions */}
      <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pb-6">
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl border border-[#8271D1] bg-[#F1EDFF] hover:bg-[#E5DEFF] text-[#5B46B6] text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          <span>Reiniciar</span>
        </button>

        <button
          type="button"
          onClick={handleFinalize}
          className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-br from-[#6754BD] to-[#5040A0] text-white text-sm font-semibold shadow-md shadow-[#5040A0]/20 hover:translate-y-[-1px] transition-all cursor-pointer whitespace-nowrap"
        >
          <Check className="w-4 h-4" aria-hidden="true" />
          <span>Guardar evaluación</span>
        </button>
      </div>
    </div>
  );
}
