import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ClipboardCheck,
  Eye,
  Search,
  Star,
  Trash2,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import type { EvaluationResult } from '../types/rubriclass';
import { getInitials } from '../utils/storage';
import { ConfirmDialog } from './ConfirmDialog';

interface ResultadosViewProps {
  results: EvaluationResult[];
  studentsCount: number;
  onDeleteResult: (id: string) => void;
  onNotify: (type: 'success' | 'error' | 'info', title: string, description?: string) => void;
}

export function ResultadosView({
  results,
  studentsCount,
  onDeleteResult,
  onNotify,
}: ResultadosViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [rubricFilter, setRubricFilter] = useState('todas');
  const [statusFilter, setStatusFilter] = useState<'todos' | 'Aprobado' | 'Reprobado'>('todos');
  const [selectedResult, setSelectedResult] = useState<EvaluationResult | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<EvaluationResult | null>(null);

  useEffect(() => {
    if (!selectedResult) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedResult(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedResult]);

  const rubricOptions = useMemo(() => {
    const titles = Array.from(new Set(results.map((r) => r.rubricTitle)));
    return titles;
  }, [results]);

  const stats = useMemo(() => {
    const totalEvaluations = results.length;
    const passedCount = results.filter((r) => r.passed).length;
    const avg =
      totalEvaluations > 0
        ? results.reduce((sum, r) => sum + r.grade, 0) / totalEvaluations
        : 0;
    return {
      totalEvaluations,
      passedCount,
      averageGrade: avg.toFixed(1),
    };
  }, [results]);

  const filteredResults = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return results.filter((item) => {
      const matchesName = item.studentName.toLowerCase().includes(query);
      const matchesRubric = rubricFilter === 'todas' || item.rubricTitle === rubricFilter;
      const itemStatus = item.passed ? 'Aprobado' : 'Reprobado';
      const matchesStatus = statusFilter === 'todos' || itemStatus === statusFilter;
      return matchesName && matchesRubric && matchesStatus;
    });
  }, [results, searchQuery, rubricFilter, statusFilter]);

  return (
    <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10 py-8 lg:py-10 space-y-6">
      {/* Header */}
      <header>
        <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#171738] tracking-tight">
          Resultados
        </h2>
        <p className="text-[#5C5790] text-base sm:text-lg mt-1">
          Consulta y revisa las evaluaciones realizadas.
        </p>
      </header>

      {/* KPI Summary Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-[#E6E2F5] shadow-sm flex items-center gap-4">
          <div className="w-13 h-13 rounded-xl bg-[#EFEBFD] text-[#6754BD] flex items-center justify-center shrink-0">
            <Users className="w-6 h-6" aria-hidden="true" />
          </div>
          <div>
            <span className="block text-xs font-medium text-[#6B6682]">Alumnos</span>
            <strong className="font-mono-num text-2xl font-bold text-[#292750]">
              {studentsCount}
            </strong>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-[#E6E2F5] shadow-sm flex items-center gap-4">
          <div className="w-13 h-13 rounded-xl bg-[#EFEBFD] text-[#6754BD] flex items-center justify-center shrink-0">
            <ClipboardCheck className="w-6 h-6" aria-hidden="true" />
          </div>
          <div>
            <span className="block text-xs font-medium text-[#6B6682]">Evaluaciones</span>
            <strong className="font-mono-num text-2xl font-bold text-[#292750]">
              {stats.totalEvaluations}
            </strong>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-[#E6E2F5] shadow-sm flex items-center gap-4">
          <div className="w-13 h-13 rounded-xl bg-[#EFEBFD] text-[#6754BD] flex items-center justify-center shrink-0">
            <Star className="w-6 h-6" aria-hidden="true" />
          </div>
          <div>
            <span className="block text-xs font-medium text-[#6B6682]">Promedio</span>
            <strong className="font-mono-num text-2xl font-bold text-[#5947AA]">
              {stats.averageGrade}
            </strong>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-[#E6E2F5] shadow-sm flex items-center gap-4">
          <div className="w-13 h-13 rounded-xl bg-[#EFEBFD] text-[#6754BD] flex items-center justify-center shrink-0">
            <TrendingUp className="w-6 h-6" aria-hidden="true" />
          </div>
          <div>
            <span className="block text-xs font-medium text-[#6B6682]">Aprobados</span>
            <strong className="font-mono-num text-2xl font-bold text-[#292750]">
              {stats.passedCount}
            </strong>
          </div>
        </div>
      </section>

      {/* Results Table Card */}
      <section className="bg-white rounded-2xl p-6 border border-[#E6E2F5] shadow-sm">
        <div className="mb-5">
          <h3 className="font-display text-2xl font-bold text-[#171738]">
            Evaluaciones realizadas
          </h3>
          <p className="text-sm text-[#6B6682] mt-0.5">
            Consulta los resultados detallados y observaciones de cada alumno.
          </p>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-col md:flex-row gap-3 mb-5">
          <div className="flex-1 h-11 border border-[#D3CFE5] rounded-xl flex items-center px-3.5 focus-within:border-[#6754BD]">
            <Search className="w-4 h-4 text-[#6754BD] mr-2.5 shrink-0" aria-hidden="true" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar alumno..."
              aria-label="Buscar alumno en resultados"
              className="w-full text-sm text-[#171738] bg-transparent focus:outline-none"
            />
          </div>

          <select
            value={rubricFilter}
            onChange={(e) => setRubricFilter(e.target.value)}
            aria-label="Filtrar por rúbrica"
            className="h-11 md:w-56 border border-[#D3CFE5] rounded-xl px-3.5 text-sm text-[#454060] bg-white focus:outline-none focus:border-[#6754BD]"
          >
            <option value="todas">Todas las rúbricas</option>
            {rubricOptions.map((title) => (
              <option key={title} value={title}>
                {title}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as 'todos' | 'Aprobado' | 'Reprobado')
            }
            aria-label="Filtrar por estado"
            className="h-11 md:w-48 border border-[#D3CFE5] rounded-xl px-3.5 text-sm text-[#454060] bg-white focus:outline-none focus:border-[#6754BD]"
          >
            <option value="todos">Todos los estados</option>
            <option value="Aprobado">Aprobado</option>
            <option value="Reprobado">Reprobado</option>
          </select>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] border-collapse">
            <thead>
              <tr className="bg-[#E5E0FA] text-[#352E5B]">
                <th className="text-left text-xs font-bold uppercase tracking-wider px-4 py-3.5 rounded-tl-xl">
                  Alumno
                </th>
                <th className="text-left text-xs font-bold uppercase tracking-wider px-4 py-3.5">
                  Rúbrica
                </th>
                <th className="text-left text-xs font-bold uppercase tracking-wider px-4 py-3.5">
                  Fecha
                </th>
                <th className="text-left text-xs font-bold uppercase tracking-wider px-4 py-3.5">
                  Puntos
                </th>
                <th className="text-left text-xs font-bold uppercase tracking-wider px-4 py-3.5">
                  Calificación
                </th>
                <th className="text-left text-xs font-bold uppercase tracking-wider px-4 py-3.5">
                  Estado
                </th>
                <th className="text-right text-xs font-bold uppercase tracking-wider px-4 py-3.5 rounded-tr-xl">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAE7F3]">
              {filteredResults.map((item) => (
                <tr key={item.id} className="hover:bg-[#FAF9FF] transition-colors">
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-[#EFEBFD] text-[#5B46B6] font-bold text-xs flex items-center justify-center shrink-0">
                        {getInitials(item.studentName)}
                      </div>
                      <span className="font-semibold text-sm text-[#292750]">
                        {item.studentName}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-sm text-[#4D4866]">{item.rubricTitle}</td>
                  <td className="px-4 py-3.5 text-sm font-mono-num text-[#625D7D]">{item.date}</td>
                  <td className="px-4 py-3.5 text-sm font-mono-num text-[#4D4866]">
                    {item.pointsEarned} / {item.maxPoints}
                  </td>
                  <td className="px-4 py-3.5 text-sm font-mono-num font-bold text-[#5947AA]">
                    {item.grade.toFixed(1)}
                  </td>
                  <td className="px-4 py-3.5">
                    {item.passed ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-700 text-xs font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>Aprobado</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-rose-50 text-rose-700 text-xs font-semibold">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>Reprobado</span>
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedResult(item)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#EFEBFD] hover:bg-[#E1DAFA] text-[#5947AA] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Ver</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(item)}
                        aria-label={`Eliminar evaluación de ${item.studentName}`}
                        className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredResults.length === 0 && (
          <div className="text-center py-12 text-[#6B6682]">
            <Search className="w-9 h-9 text-[#9E8EE0] mx-auto mb-2.5" aria-hidden="true" />
            <p className="text-sm font-medium">No se encontraron resultados con estos filtros.</p>
          </div>
        )}
      </section>

      {/* Evaluation Detail Modal */}
      {selectedResult && (
        <div
          className="fixed inset-0 z-50 bg-[#171738]/55 flex items-center justify-center p-4"
          onClick={() => setSelectedResult(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-result-student"
        >
          <div
            className="w-full max-w-xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl p-6 sm:p-7 relative shadow-xl border border-[#E4E0F3]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedResult(null)}
              aria-label="Cerrar detalle"
              className="absolute top-5 right-5 w-9 h-9 rounded-full bg-[#EFEBFD] hover:bg-[#E1DAFA] text-[#5947AA] flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="pr-10">
              <span className="text-xs font-semibold text-[#6754BD]">Detalle de evaluación</span>
              <h3 id="modal-result-student" className="font-display text-2xl font-bold text-[#171738] mt-1">
                {selectedResult.studentName}
              </h3>
              <p className="text-sm text-[#6B6682]">{selectedResult.rubricTitle}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 my-6">
              <div className="bg-[#F5F3FF] rounded-xl p-4">
                <span className="block text-xs text-[#6B6682] mb-1">Fecha</span>
                <strong className="font-mono-num text-base font-bold text-[#5947AA]">
                  {selectedResult.date}
                </strong>
              </div>
              <div className="bg-[#F5F3FF] rounded-xl p-4">
                <span className="block text-xs text-[#6B6682] mb-1">Puntuación</span>
                <strong className="font-mono-num text-base font-bold text-[#5947AA]">
                  {selectedResult.pointsEarned} / {selectedResult.maxPoints}
                </strong>
              </div>
              <div className="bg-[#F5F3FF] rounded-xl p-4">
                <span className="block text-xs text-[#6B6682] mb-1">Calificación</span>
                <strong className="font-mono-num text-base font-bold text-[#5947AA]">
                  {selectedResult.grade.toFixed(1)}
                </strong>
              </div>
            </div>

            <div>
              <h4 className="font-display text-sm font-bold text-[#292750] mb-2.5">
                Resultados por criterio
              </h4>
              <div className="divide-y divide-[#E7E3F3] border border-[#E7E3F3] rounded-xl overflow-hidden">
                {selectedResult.criteriaScores.map((cs) => (
                  <div
                    key={cs.criterionId}
                    className="flex items-center justify-between px-4 py-3 text-sm bg-white"
                  >
                    <div>
                      <span className="font-medium text-[#292750]">{cs.criterionName}</span>
                      <span className="text-xs text-[#6B6682] ml-2">· {cs.levelName}</span>
                    </div>
                    <strong className="font-mono-num text-[#6754BD]">
                      {cs.pointsEarned} / {cs.maxPoints}
                    </strong>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-5 bg-[#F5F3FF] rounded-xl p-4">
              <h4 className="font-display text-sm font-bold text-[#292750] mb-1">Comentarios</h4>
              <p className="text-sm text-[#57526E] leading-relaxed">{selectedResult.comments}</p>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Eliminar evaluación"
        description={`¿Deseas eliminar el registro de evaluación de ${deleteTarget?.studentName ?? ''}?`}
        confirmLabel="Eliminar"
        onConfirm={() => {
          if (deleteTarget) {
            onDeleteResult(deleteTarget.id);
            onNotify('info', 'Evaluación eliminada', `Se eliminó el registro de ${deleteTarget.studentName}.`);
          }
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
