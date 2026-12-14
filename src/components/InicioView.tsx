import { useState } from 'react';
import { ArrowRight, BarChart3, CheckSquare, PlusCircle, Star } from 'lucide-react';
import type { AppPage } from '../types/rubriclass';

interface InicioViewProps {
  onNavigate: (page: AppPage) => void;
  rubricsCount: number;
  evaluationsCount: number;
  studentsCount: number;
}

const PREVIEW_CRITERIA = [
  { id: 'contenido', label: 'Contenido', options: [4, 3, 2] },
  { id: 'organizacion', label: 'Organización', options: [4, 3, 2] },
  { id: 'creatividad', label: 'Creatividad', options: [4, 3, 2] },
];

export function InicioView({
  onNavigate,
  rubricsCount,
  evaluationsCount,
  studentsCount,
}: InicioViewProps) {
  const [previewScores, setPreviewScores] = useState<Record<string, number>>({
    contenido: 4,
    organizacion: 3,
    creatividad: 4,
  });

  const previewTotal = Object.values(previewScores).reduce((sum, val) => sum + val, 0);

  return (
    <div className="max-w-[1200px] mx-auto px-5 sm:px-8 lg:px-10 py-8 lg:py-12">
      {/* Hero Section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center pt-2 pb-12 lg:pb-16">
        <div className="lg:col-span-7 space-y-6">
          <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-[#5B46B6]">
            <span>Plataforma educativa</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{rubricsCount} rúbricas activas</span>
          </div>

          <h2
            className="font-display font-extrabold text-4xl sm:text-5xl text-[#171738] leading-[1.08] tracking-tight max-w-xl"
            style={{ textWrap: 'balance' }}
          >
            Crea rúbricas de forma <span className="text-[#6754BD]">fácil y rápida</span>
          </h2>

          <p className="text-[#5C5775] text-base sm:text-lg leading-relaxed max-w-xl">
            Organiza tus criterios de evaluación, asigna puntos por nivel y aplica rúbricas
            personalizadas para tus actividades, proyectos y exposiciones.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-1">
            <button
              type="button"
              onClick={() => onNavigate('crear')}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-br from-[#6754BD] to-[#5040A0] text-white font-semibold text-base shadow-md shadow-[#5040A0]/20 hover:translate-y-[-1px] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6754BD] focus-visible:ring-offset-2"
            >
              <span>Crear mi rúbrica</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>

            <a
              href="#caracteristicas"
              className="inline-flex items-center px-6 py-3.5 rounded-xl border border-[#8271D1] bg-white text-[#5C4BAA] font-semibold text-base hover:bg-[#F3F0FF] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6754BD] focus-visible:ring-offset-2"
            >
              Conocer más
            </a>
          </div>
        </div>

        {/* Interactive Rubric Preview Card */}
        <div className="lg:col-span-5 flex justify-center lg:justify-end">
          <div className="w-full max-w-[395px] bg-white rounded-2xl p-6 border border-[#E2DDF3] shadow-lg shadow-[#3A306E]/10 rotate-[1.2deg] hover:rotate-0 transition-transform duration-200">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2.5">
                <Star className="w-6 h-6 text-[#6754BD] fill-[#E9E3FF]" aria-hidden="true" />
                <strong className="font-display text-lg text-[#28244D]">Mi rúbrica</strong>
              </div>
              <span className="font-mono-num text-sm font-semibold text-[#5947AA]">
                {previewTotal} / 12 pts
              </span>
            </div>

            <div className="h-2 w-full bg-[#EFEBFD] rounded-full overflow-hidden mb-5">
              <div
                className="h-full bg-[#6754BD] rounded-full transition-all duration-200"
                style={{ width: `${(previewTotal / 12) * 100}%` }}
              />
            </div>

            <div className="divide-y divide-[#E8E4F4]">
              {PREVIEW_CRITERIA.map((row) => (
                <div
                  key={row.id}
                  className="grid grid-cols-[1.3fr_repeat(3,1fr)] items-center py-3 gap-1.5"
                >
                  <div className="font-semibold text-sm text-[#39355B]">{row.label}</div>
                  {row.options.map((pts) => {
                    const selected = previewScores[row.id] === pts;
                    return (
                      <button
                        key={pts}
                        type="button"
                        onClick={() =>
                          setPreviewScores((prev) => ({
                            ...prev,
                            [row.id]: pts,
                          }))
                        }
                        className={`py-1.5 px-2 rounded-md text-xs font-semibold tabular-nums transition-colors cursor-pointer whitespace-nowrap ${
                          selected
                            ? 'bg-[#6754BD] text-white'
                            : 'bg-[#F1EEFF] text-[#5947AA] hover:bg-[#E4DDFF]'
                        }`}
                      >
                        {pts} pts
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>

            <p className="mt-4 text-xs text-[#6B6682]">
              Vista interactiva de ejemplo · Haz clic en los puntos para probar.
            </p>
          </div>
        </div>
      </section>

      {/* Capabilities Section */}
      <section id="caracteristicas" className="py-8 lg:py-12">
        <div className="text-center max-w-xl mx-auto mb-9">
          <span className="text-sm font-semibold text-[#6754BD] tracking-wide">
            ¿Qué puedes hacer?
          </span>
          <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#171738] mt-1.5">
            Todo lo necesario para evaluar
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <button
            type="button"
            onClick={() => onNavigate('crear')}
            className="text-left bg-white p-7 rounded-2xl border border-[#E7E3F5] hover:border-[#C2B6EE] hover:shadow-md hover:shadow-[#4B4082]/5 transition-all duration-150 cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6754BD]"
          >
            <div className="w-12 h-12 rounded-xl bg-[#EFEBFD] text-[#604BB3] flex items-center justify-center mb-5 group-hover:bg-[#6754BD] group-hover:text-white transition-colors">
              <PlusCircle className="w-6 h-6" aria-hidden="true" />
            </div>
            <h4 className="font-display text-xl font-bold text-[#171738] mb-2">Crear rúbricas</h4>
            <p className="text-sm text-[#625D7D] leading-relaxed mb-4">
              Diseña rúbricas personalizadas con los criterios, niveles y descripciones que necesites.
            </p>
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#5B46B6]">
              <span>Abrir editor</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('evaluar')}
            className="text-left bg-white p-7 rounded-2xl border border-[#E7E3F5] hover:border-[#C2B6EE] hover:shadow-md hover:shadow-[#4B4082]/5 transition-all duration-150 cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6754BD]"
          >
            <div className="w-12 h-12 rounded-xl bg-[#EFEBFD] text-[#604BB3] flex items-center justify-center mb-5 group-hover:bg-[#6754BD] group-hover:text-white transition-colors">
              <CheckSquare className="w-6 h-6" aria-hidden="true" />
            </div>
            <h4 className="font-display text-xl font-bold text-[#171738] mb-2">
              Evaluar fácilmente
            </h4>
            <p className="text-sm text-[#625D7D] leading-relaxed mb-4">
              Utiliza tus rúbricas guardadas para calificar actividades de manera clara y ordenada.
            </p>
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#5B46B6]">
              <span>Comenzar evaluación</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('resultados')}
            className="text-left bg-white p-7 rounded-2xl border border-[#E7E3F5] hover:border-[#C2B6EE] hover:shadow-md hover:shadow-[#4B4082]/5 transition-all duration-150 cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6754BD]"
          >
            <div className="w-12 h-12 rounded-xl bg-[#EFEBFD] text-[#604BB3] flex items-center justify-center mb-5 group-hover:bg-[#6754BD] group-hover:text-white transition-colors">
              <BarChart3 className="w-6 h-6" aria-hidden="true" />
            </div>
            <h4 className="font-display text-xl font-bold text-[#171738] mb-2">Ver resultados</h4>
            <p className="text-sm text-[#625D7D] leading-relaxed mb-4">
              Consulta el historial de evaluaciones, el promedio del grupo y el desempeño por alumno.
            </p>
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#5B46B6] tabular-nums">
              <span>{evaluationsCount} evaluaciones registradas</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </span>
          </button>
        </div>
      </section>

      {/* Bottom CTA Banner */}
      <section className="my-8 bg-gradient-to-r from-[#39356D] to-[#6251AD] text-white rounded-2xl p-7 sm:p-9 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <h3 className="font-display text-2xl font-bold mb-1.5">
            ¿Listo para crear tu primera rúbrica?
          </h3>
          <p className="text-[#E0DCF7] text-sm sm:text-base">
            Empieza a organizar tus evaluaciones y califica a tus {studentsCount} alumnos en minutos.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('crear')}
          className="inline-flex items-center justify-center gap-2 bg-white text-[#5543A3] px-6 py-3.5 rounded-xl font-semibold text-sm sm:text-base hover:bg-[#F3F1FF] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <span>Comenzar ahora</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </section>

      {/* Clean Footer */}
      <footer className="border-t border-[#DCD8EB] pt-6 pb-2 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 text-sm text-[#6D6884]">
        <strong className="font-display text-[#4E4385]">RubriClass</strong>
        <span>Herramienta educativa para crear, aplicar y organizar rúbricas.</span>
      </footer>
    </div>
  );
}
