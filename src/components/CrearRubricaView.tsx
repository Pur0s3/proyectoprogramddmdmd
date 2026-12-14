import { useEffect, useState } from 'react';
import {
  Check,
  FilePlus2,
  FolderOpen,
  Grid3X3,
  Plus,
  Settings2,
  SlidersHorizontal,
  Star,
  Trash2,
} from 'lucide-react';
import { DEFAULT_LEVEL_NAMES, SUBJECT_OPTIONS } from '../data/seedData';
import type { Rubric, RubricCriterion, RubricLevel } from '../types/rubriclass';
import { getRubricMaxPoints } from '../utils/storage';
import { ConfirmDialog } from './ConfirmDialog';

interface CrearRubricaViewProps {
  rubrics: Rubric[];
  onSaveRubric: (rubric: Rubric) => void;
  onDeleteRubric: (id: string) => void;
  onUseRubricForEvaluation: (id: string) => void;
  onNotify: (type: 'success' | 'error' | 'info', title: string, description?: string, actionLabel?: string, onAction?: () => void) => void;
}

function buildDefaultLevels(count: number): RubricLevel[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `lvl-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 6)}`,
    name: DEFAULT_LEVEL_NAMES[i] ?? `Nivel ${i + 1}`,
    points: Math.max(1, count - i),
  }));
}

function buildDefaultCriteria(count: number, levels: RubricLevel[]): RubricCriterion[] {
  return Array.from({ length: count }, (_, i) => {
    const descriptors: Record<string, string> = {};
    levels.forEach((lvl) => {
      descriptors[lvl.id] = '';
    });
    return {
      id: `crit-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 6)}`,
      name: `Criterio ${i + 1}`,
      description: '',
      descriptors,
    };
  });
}

export function CrearRubricaView({
  rubrics,
  onSaveRubric,
  onDeleteRubric,
  onUseRubricForEvaluation,
  onNotify,
}: CrearRubricaViewProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [criteriaCountInput, setCriteriaCountInput] = useState(4);
  const [levelsCountInput, setLevelsCountInput] = useState(4);

  const [levels, setLevels] = useState<RubricLevel[]>(() => buildDefaultLevels(4));
  const [criteria, setCriteria] = useState<RubricCriterion[]>(() =>
    buildDefaultCriteria(4, levels),
  );

  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Rubric | null>(null);

  useEffect(() => {
    setCriteriaCountInput(criteria.length);
  }, [criteria.length]);

  useEffect(() => {
    setLevelsCountInput(levels.length);
  }, [levels.length]);

  const maxPoints = getRubricMaxPoints(levels, criteria.length);

  const handleLoadRubric = (rubric: Rubric) => {
    setEditingId(rubric.id);
    setTitle(rubric.title);
    setSubject(rubric.subject);
    setDescription(rubric.description);
    setLevels(rubric.levels.map((l) => ({ ...l })));
    setCriteria(
      rubric.criteria.map((c) => ({
        ...c,
        descriptors: { ...c.descriptors },
      })),
    );
    setCriteriaCountInput(rubric.criteria.length);
    setLevelsCountInput(rubric.levels.length);
  };

  const handleResetNew = () => {
    const freshLevels = buildDefaultLevels(4);
    setEditingId(null);
    setTitle('');
    setSubject('');
    setDescription('');
    setLevels(freshLevels);
    setCriteria(buildDefaultCriteria(4, freshLevels));
    setCriteriaCountInput(4);
    setLevelsCountInput(4);
  };

  const handleApplyDimensions = () => {
    const targetCriteria = Math.min(20, Math.max(1, Number(criteriaCountInput) || 1));
    const targetLevels = Math.min(8, Math.max(1, Number(levelsCountInput) || 1));
    setCriteriaCountInput(targetCriteria);
    setLevelsCountInput(targetLevels);

    // Resize levels while preserving existing ones
    const nextLevels: RubricLevel[] = Array.from({ length: targetLevels }, (_, i) => {
      if (levels[i]) {
        return levels[i];
      }
      return {
        id: `lvl-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 6)}`,
        name: DEFAULT_LEVEL_NAMES[i] ?? `Nivel ${i + 1}`,
        points: Math.max(0, targetLevels - i),
      };
    });

    // Resize criteria while preserving existing cells
    const nextCriteria: RubricCriterion[] = Array.from({ length: targetCriteria }, (_, i) => {
      const existing = criteria[i];
      const descriptors: Record<string, string> = {};
      nextLevels.forEach((lvl) => {
        descriptors[lvl.id] = existing?.descriptors[lvl.id] ?? '';
      });
      if (existing) {
        return {
          ...existing,
          descriptors,
        };
      }
      return {
        id: `crit-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 6)}`,
        name: `Criterio ${i + 1}`,
        description: '',
        descriptors,
      };
    });

    setLevels(nextLevels);
    setCriteria(nextCriteria);
    onNotify('info', 'Estructura actualizada', `${targetCriteria} criterios y ${targetLevels} niveles.`);
  };

  const handleLevelChange = (index: number, field: 'name' | 'points', value: string) => {
    setLevels((prev) =>
      prev.map((lvl, idx) => {
        if (idx !== index) return lvl;
        if (field === 'points') {
          const parsed = Math.max(0, Number(value) || 0);
          return { ...lvl, points: parsed };
        }
        return { ...lvl, name: value };
      }),
    );
  };

  const handleCriterionField = (
    criterionId: string,
    field: 'name' | 'description',
    value: string,
  ) => {
    setCriteria((prev) =>
      prev.map((crit) => (crit.id === criterionId ? { ...crit, [field]: value } : crit)),
    );
  };

  const handleDescriptorChange = (criterionId: string, levelId: string, value: string) => {
    setCriteria((prev) =>
      prev.map((crit) =>
        crit.id === criterionId
          ? {
              ...crit,
              descriptors: {
                ...crit.descriptors,
                [levelId]: value,
              },
            }
          : crit,
      ),
    );
  };

  const handleAddCriterion = () => {
    if (criteria.length >= 20) {
      onNotify('info', 'Límite alcanzado', 'Puedes agregar un máximo de 20 criterios por rúbrica.');
      return;
    }
    const descriptors: Record<string, string> = {};
    levels.forEach((lvl) => {
      descriptors[lvl.id] = '';
    });
    const newCriterion: RubricCriterion = {
      id: `crit-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: `Criterio ${criteria.length + 1}`,
      description: '',
      descriptors,
    };
    setCriteria((prev) => [...prev, newCriterion]);
  };

  const handleRemoveCriterion = (criterionId: string) => {
    if (criteria.length <= 1) {
      onNotify('info', 'Mínimo requerido', 'La rúbrica debe tener al menos un criterio.');
      return;
    }
    setCriteria((prev) => prev.filter((c) => c.id !== criterionId));
  };

  const handleSave = () => {
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      onNotify('error', 'Falta el título', 'Primero escribe un título para la rúbrica.');
      return;
    }

    const now = new Date().toISOString();
    const id = editingId ?? `rubric-${Date.now()}`;
    const existingCreated = rubrics.find((r) => r.id === editingId)?.createdAt;

    const rubricToSave: Rubric = {
      id,
      title: cleanTitle,
      subject: subject || 'Otra',
      description: description.trim(),
      levels: levels.map((lvl, idx) => ({
        ...lvl,
        name: lvl.name.trim() || `Nivel ${idx + 1}`,
      })),
      criteria: criteria.map((crit, idx) => ({
        ...crit,
        name: crit.name.trim() || `Criterio ${idx + 1}`,
        description: crit.description.trim(),
      })),
      createdAt: existingCreated ?? now,
      updatedAt: now,
    };

    onSaveRubric(rubricToSave);
    setEditingId(rubricToSave.id);
    onNotify(
      'success',
      `Rúbrica "${rubricToSave.title}" guardada`,
      `Puntuación máxima de ${maxPoints} puntos lista para evaluar.`,
      'Evaluar con esta rúbrica',
      () => onUseRubricForEvaluation(rubricToSave.id),
    );
  };

  return (
    <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10 py-8 lg:py-10 space-y-6">
      {/* Header */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#171738] tracking-tight">
            Crear rúbrica
          </h2>
          <p className="text-[#5C5790] text-base sm:text-lg mt-1">
            Crea y personaliza tu propia rúbrica de evaluación.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handleResetNew}
            className="inline-flex items-center gap-2 px-4 py-3 rounded-xl border border-[#D3CFE5] bg-white text-[#4E4968] text-sm font-semibold hover:bg-[#F3F0FF] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <FilePlus2 className="w-4 h-4" aria-hidden="true" />
            <span>Nueva</span>
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-br from-[#6754BD] to-[#5040A0] text-white text-sm font-semibold shadow-md shadow-[#5040A0]/20 hover:translate-y-[-1px] transition-all cursor-pointer whitespace-nowrap shrink-0"
          >
            <Check className="w-4 h-4" aria-hidden="true" />
            <span>Guardar rúbrica</span>
          </button>
        </div>
      </header>

      {/* Saved Rubrics Library */}
      {rubrics.length > 0 && (
        <section className="bg-white rounded-2xl p-5 border border-[#E6E2F5] shadow-sm">
          <div className="flex items-center justify-between gap-4 mb-3.5">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#292750]">
              <FolderOpen className="w-4 h-4 text-[#604BB3]" aria-hidden="true" />
              <span>Rúbricas guardadas ({rubrics.length})</span>
            </div>
            <span className="text-xs text-[#6D6884]">
              Haz clic en una rúbrica para editarla o crear una nueva.
            </span>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {rubrics.map((item) => {
              const isSelected = editingId === item.id;
              const itemMax = getRubricMaxPoints(item.levels, item.criteria.length);
              return (
                <div
                  key={item.id}
                  className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-sm transition-colors ${
                    isSelected
                      ? 'bg-[#EFEBFD] border-[#6754BD] text-[#392B7A]'
                      : 'bg-[#FAF9FF] border-[#E0DCF0] text-[#3B3759] hover:border-[#B8A8E9]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handleLoadRubric(item)}
                    className="font-semibold text-left cursor-pointer whitespace-nowrap"
                  >
                    {item.title}
                  </button>
                  <span className="text-xs text-[#6B6682] font-mono-num">
                    {item.subject} · {itemMax} pts
                  </span>
                  {rubrics.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(item)}
                      aria-label={`Eliminar rúbrica ${item.title}`}
                      className="ml-1 text-[#77728B] hover:text-rose-600 p-0.5 rounded cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Información de la rúbrica */}
      <section className="bg-white rounded-2xl p-6 border border-[#E6E2F5] shadow-sm">
        <div className="flex items-center gap-2.5 text-lg font-display font-bold text-[#171738] mb-5">
          <SlidersHorizontal className="w-5 h-5 text-[#604BB3]" aria-hidden="true" />
          <h3>Información de la rúbrica</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="flex flex-col">
            <label htmlFor="rubric-title" className="text-sm font-semibold text-[#2E2A52] mb-2">
              Título de la rúbrica
            </label>
            <input
              id="rubric-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ej. Evaluación de proyecto"
              className="h-12 border border-[#D3CFE5] rounded-xl px-4 text-sm text-[#171738] bg-white focus:outline-none focus:border-[#6754BD] focus:ring-2 focus:ring-[#6754BD]/15"
            />
          </div>

          <div className="flex flex-col">
            <label htmlFor="rubric-subject" className="text-sm font-semibold text-[#2E2A52] mb-2">
              Materia
            </label>
            <select
              id="rubric-subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="h-12 border border-[#D3CFE5] rounded-xl px-4 text-sm text-[#171738] bg-white focus:outline-none focus:border-[#6754BD] focus:ring-2 focus:ring-[#6754BD]/15"
            >
              <option value="">Selecciona una materia</option>
              {SUBJECT_OPTIONS.map((subj) => (
                <option key={subj} value={subj}>
                  {subj}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2 flex flex-col">
            <label htmlFor="rubric-desc" className="text-sm font-semibold text-[#2E2A52] mb-2">
              Información / descripción
            </label>
            <textarea
              id="rubric-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Escribe aquí la información o instrucciones de la actividad..."
              rows={3}
              className="border border-[#D3CFE5] rounded-xl p-3.5 text-sm text-[#171738] bg-white resize-y focus:outline-none focus:border-[#6754BD] focus:ring-2 focus:ring-[#6754BD]/15"
            />
          </div>
        </div>
      </section>

      {/* Configuración de la rúbrica */}
      <section className="bg-white rounded-2xl p-6 border border-[#E6E2F5] shadow-sm">
        <div className="flex items-center gap-2.5 text-lg font-display font-bold text-[#171738] mb-5">
          <Settings2 className="w-5 h-5 text-[#604BB3]" aria-hidden="true" />
          <h3>Configuración de la rúbrica</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-end">
          <div className="flex flex-col">
            <label htmlFor="criteria-count" className="text-sm font-semibold text-[#2E2A52] mb-2">
              Número de criterios
            </label>
            <input
              id="criteria-count"
              type="number"
              min={1}
              max={20}
              value={criteriaCountInput}
              onChange={(e) => setCriteriaCountInput(Number(e.target.value))}
              className="h-12 border border-[#D3CFE5] rounded-xl px-4 text-sm font-mono-num text-[#171738] focus:outline-none focus:border-[#6754BD]"
            />
            <span className="text-xs text-[#6B6682] mt-1.5">Cada criterio será una fila (1–20).</span>
          </div>

          <div className="flex flex-col">
            <label htmlFor="levels-count" className="text-sm font-semibold text-[#2E2A52] mb-2">
              Número de niveles
            </label>
            <input
              id="levels-count"
              type="number"
              min={1}
              max={8}
              value={levelsCountInput}
              onChange={(e) => setLevelsCountInput(Number(e.target.value))}
              className="h-12 border border-[#D3CFE5] rounded-xl px-4 text-sm font-mono-num text-[#171738] focus:outline-none focus:border-[#6754BD]"
            />
            <span className="text-xs text-[#6B6682] mt-1.5">Cada nivel será una columna (1–8).</span>
          </div>

          <div className="flex flex-col">
            <button
              type="button"
              onClick={handleApplyDimensions}
              className="h-12 px-5 rounded-xl bg-[#5743A5] hover:bg-[#493790] text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              Generar estructura
            </button>
            <span className="text-xs text-transparent select-none mt-1.5" aria-hidden="true">
              .
            </span>
          </div>
        </div>
      </section>

      {/* Niveles de evaluación */}
      <section className="bg-white rounded-2xl p-6 border border-[#E6E2F5] shadow-sm">
        <div className="flex items-center gap-2.5 text-lg font-display font-bold text-[#171738] mb-1">
          <Star className="w-5 h-5 text-[#604BB3]" aria-hidden="true" />
          <h3>Niveles de evaluación</h3>
        </div>
        <p className="text-sm text-[#6B6682] mb-5">
          Define el nombre y el puntaje máximo que otorga cada nivel.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {levels.map((level, index) => (
            <div
              key={level.id}
              className="bg-[#F6F4FF] border border-[#DCD4F4] rounded-xl p-4 space-y-3"
            >
              <div>
                <label
                  htmlFor={`level-name-${level.id}`}
                  className="block text-xs font-semibold text-[#5B4AA5] mb-1"
                >
                  Nivel {index + 1}
                </label>
                <input
                  id={`level-name-${level.id}`}
                  type="text"
                  value={level.name}
                  onChange={(e) => handleLevelChange(index, 'name', e.target.value)}
                  className="w-full h-10 border border-[#CFC8E8] rounded-lg px-3 text-sm bg-white text-[#171738] focus:outline-none focus:border-[#6754BD]"
                />
              </div>
              <div>
                <label
                  htmlFor={`level-pts-${level.id}`}
                  className="block text-xs font-semibold text-[#5B4AA5] mb-1"
                >
                  Puntos
                </label>
                <input
                  id={`level-pts-${level.id}`}
                  type="number"
                  min={0}
                  value={level.points}
                  onChange={(e) => handleLevelChange(index, 'points', e.target.value)}
                  className="w-full h-10 border border-[#CFC8E8] rounded-lg px-3 text-sm font-mono-num bg-white text-[#171738] focus:outline-none focus:border-[#6754BD]"
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Vista previa de la rúbrica */}
      <section className="bg-white rounded-2xl p-6 border border-[#E6E2F5] shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
          <div>
            <div className="flex items-center gap-2.5 text-lg font-display font-bold text-[#171738]">
              <Grid3X3 className="w-5 h-5 text-[#604BB3]" aria-hidden="true" />
              <h3>Vista previa de la rúbrica</h3>
            </div>
            <p className="text-sm text-[#6B6682] mt-1">
              Haz clic en cualquier celda para editar el criterio y las descripciones de desempeño.
            </p>
          </div>

          <button
            type="button"
            onClick={handleAddCriterion}
            className="inline-flex items-center gap-1.5 border border-[#8171D1] bg-[#F2EEFF] hover:bg-[#E6DFFF] text-[#5947AA] px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Agregar criterio</span>
          </button>
        </div>

        <div className="overflow-x-auto border border-[#D4CFE5] rounded-xl">
          <table className="w-full min-w-[760px] border-collapse">
            <thead>
              <tr className="bg-[#E5E0FA] text-[#2B254F]">
                <th className="text-left text-sm font-bold px-4 py-3.5 border-b border-r border-[#CFC9E2] min-w-[200px]">
                  Criterio
                </th>
                {levels.map((lvl, idx) => (
                  <th
                    key={lvl.id}
                    className="text-left text-sm font-bold px-3 py-2.5 border-b border-r border-[#CFC9E2] min-w-[165px]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <input
                        type="text"
                        value={lvl.name}
                        aria-label={`Nombre del nivel ${idx + 1}`}
                        onChange={(e) => handleLevelChange(idx, 'name', e.target.value)}
                        className="w-full bg-transparent font-bold text-sm text-[#2B254F] border border-transparent hover:border-[#C0B6E3] focus:border-[#6754BD] focus:bg-white rounded-md px-2 py-1 focus:outline-none"
                      />
                      <span className="font-mono-num text-xs font-semibold text-[#5947AA] shrink-0">
                        {lvl.points} pts
                      </span>
                    </div>
                  </th>
                ))}
                <th className="text-center text-sm font-bold px-3 py-3.5 border-b border-[#CFC9E2] w-20">
                  Acción
                </th>
              </tr>
            </thead>
            <tbody>
              {criteria.map((criterion, cIdx) => (
                <tr key={criterion.id} className="border-b border-[#E5E2F0] last:border-b-0 align-top">
                  <td className="p-3 border-r border-[#E5E2F0] bg-[#FCFBFF]">
                    <input
                      type="text"
                      value={criterion.name}
                      aria-label={`Nombre del criterio ${cIdx + 1}`}
                      placeholder="Nombre del criterio"
                      onChange={(e) => handleCriterionField(criterion.id, 'name', e.target.value)}
                      className="w-full font-semibold text-sm text-[#171738] bg-transparent border border-transparent hover:border-[#D4CDEE] focus:border-[#6754BD] focus:bg-white rounded-lg px-2.5 py-1.5 focus:outline-none mb-1"
                    />
                    <input
                      type="text"
                      value={criterion.description}
                      aria-label={`Subtítulo del criterio ${cIdx + 1}`}
                      placeholder="Breve descripción (opcional)"
                      onChange={(e) =>
                        handleCriterionField(criterion.id, 'description', e.target.value)
                      }
                      className="w-full text-xs text-[#625D7D] bg-transparent border border-transparent hover:border-[#D4CDEE] focus:border-[#6754BD] focus:bg-white rounded-lg px-2.5 py-1 focus:outline-none"
                    />
                  </td>

                  {levels.map((lvl) => (
                    <td key={lvl.id} className="p-2.5 border-r border-[#E5E2F0]">
                      <textarea
                        value={criterion.descriptors[lvl.id] ?? ''}
                        placeholder="Describe el desempeño..."
                        rows={3}
                        onChange={(e) =>
                          handleDescriptorChange(criterion.id, lvl.id, e.target.value)
                        }
                        className="w-full text-xs leading-relaxed text-[#39355B] bg-transparent border border-transparent hover:border-[#D4CDEE] focus:border-[#6754BD] focus:bg-white rounded-lg p-2 resize-y focus:outline-none"
                      />
                    </td>
                  ))}

                  <td className="p-3 text-center align-middle">
                    <button
                      type="button"
                      onClick={() => handleRemoveCriterion(criterion.id)}
                      title="Eliminar criterio"
                      aria-label={`Eliminar criterio ${criterion.name}`}
                      className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#EFEBFD] hover:bg-rose-100 text-[#604BB3] hover:text-rose-700 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Puntuación máxima */}
      <section className="bg-[#EAE4FF] border border-[#C3B4EE] rounded-2xl px-6 py-4 flex items-center justify-between">
        <div className="flex items-baseline gap-2 text-[#3E356B]">
          <strong className="font-semibold text-base">Puntuación máxima:</strong>
          <span className="font-mono-num text-2xl font-bold text-[#5947AA]">{maxPoints}</span>
          <span className="text-sm font-medium">puntos</span>
        </div>
        <Star className="w-6 h-6 text-[#6D56C7]" aria-hidden="true" />
      </section>

      {/* Acciones finales */}
      <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pb-6">
        <button
          type="button"
          onClick={() => setConfirmClearOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl border border-[#8271D1] bg-[#F1EDFF] hover:bg-[#E5DEFF] text-[#5B46B6] text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
        >
          <Trash2 className="w-4 h-4" aria-hidden="true" />
          <span>Limpiar formulario</span>
        </button>

        <button
          type="button"
          onClick={handleSave}
          className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-gradient-to-br from-[#6754BD] to-[#5040A0] text-white text-sm font-semibold shadow-md shadow-[#5040A0]/20 hover:translate-y-[-1px] transition-all cursor-pointer whitespace-nowrap"
        >
          <Check className="w-4 h-4" aria-hidden="true" />
          <span>Guardar rúbrica</span>
        </button>
      </div>

      <ConfirmDialog
        open={confirmClearOpen}
        title="Limpiar rúbrica"
        description="Se borrará el contenido actual del editor para comenzar una rúbrica en blanco. Las rúbricas ya guardadas no se eliminarán."
        confirmLabel="Sí, limpiar"
        onConfirm={() => {
          handleResetNew();
          setConfirmClearOpen(false);
        }}
        onCancel={() => setConfirmClearOpen(false)}
      />

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Eliminar rúbrica guardada"
        description={`¿Deseas eliminar "${deleteTarget?.title ?? ''}" de tu biblioteca de rúbricas?`}
        confirmLabel="Eliminar"
        onConfirm={() => {
          if (deleteTarget) {
            onDeleteRubric(deleteTarget.id);
            if (editingId === deleteTarget.id) {
              handleResetNew();
            }
            onNotify('info', 'Rúbrica eliminada', `"${deleteTarget.title}" fue eliminada.`);
          }
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
