import { FormEvent, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Plus,
  Search,
  Star,
  Trash2,
  Users,
} from 'lucide-react';
import type { Student } from '../types/rubriclass';
import { ConfirmDialog } from './ConfirmDialog';

interface AlumnosViewProps {
  students: Student[];
  onAddStudent: (student: Student) => void;
  onDeleteStudent: (id: string) => void;
  onNotify: (type: 'success' | 'error' | 'info', title: string, description?: string) => void;
}

export function AlumnosView({
  students,
  onAddStudent,
  onDeleteStudent,
  onNotify,
}: AlumnosViewProps) {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [gradeInput, setGradeInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<Student | null>(null);

  const averageGrade = useMemo(() => {
    if (students.length === 0) return '0.0';
    const total = students.reduce((sum, s) => sum + s.grade, 0);
    return (total / students.length).toFixed(1);
  }, [students]);

  const filteredStudents = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return students;
    return students.filter((s) =>
      `${s.firstName} ${s.lastName}`.toLowerCase().includes(query),
    );
  }, [students, searchQuery]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanFirst = firstName.trim();
    const cleanLast = lastName.trim();
    const parsedGrade = Number(gradeInput);

    if (!cleanFirst || !cleanLast || Number.isNaN(parsedGrade)) {
      onNotify('error', 'Datos incompletos', 'Completa el nombre, apellidos y calificación.');
      return;
    }

    if (parsedGrade < 0 || parsedGrade > 10) {
      onNotify('error', 'Calificación inválida', 'La calificación debe estar entre 0 y 10.');
      return;
    }

    const newStudent: Student = {
      id: `stu-${Date.now()}`,
      firstName: cleanFirst,
      lastName: cleanLast,
      grade: Number(parsedGrade.toFixed(1)),
      createdAt: new Date().toISOString(),
    };

    onAddStudent(newStudent);
    setFirstName('');
    setLastName('');
    setGradeInput('');
    onNotify('success', 'Alumno agregado', `${cleanFirst} ${cleanLast} fue añadido a la lista.`);
  };

  return (
    <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10 py-8 lg:py-10 space-y-6">
      {/* Header */}
      <header>
        <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#171738] tracking-tight">
          Alumnos
        </h2>
        <p className="text-[#5C5790] text-base sm:text-lg mt-1">
          Agrega alumnos y consulta el promedio actual del grupo.
        </p>
      </header>

      {/* Add Student Form Card */}
      <section className="bg-white rounded-2xl p-6 border border-[#E6E2F5] shadow-sm">
        <div className="mb-5">
          <h3 className="font-display text-xl font-bold text-[#171738]">Agregar alumno</h3>
          <p className="text-sm text-[#6B6682] mt-0.5">
            Ingresa los datos del alumno para añadirlo a la lista del grupo.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          <div className="md:col-span-4 flex flex-col">
            <label htmlFor="stu-first" className="text-sm font-semibold text-[#3B3659] mb-1.5">
              Nombre
            </label>
            <input
              id="stu-first"
              type="text"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              placeholder="Nombre del alumno"
              required
              className="h-11 border border-[#D3CFE5] rounded-xl px-3.5 text-sm text-[#171738] bg-white focus:outline-none focus:border-[#6754BD]"
            />
          </div>

          <div className="md:col-span-4 flex flex-col">
            <label htmlFor="stu-last" className="text-sm font-semibold text-[#3B3659] mb-1.5">
              Apellidos
            </label>
            <input
              id="stu-last"
              type="text"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              placeholder="Apellidos del alumno"
              required
              className="h-11 border border-[#D3CFE5] rounded-xl px-3.5 text-sm text-[#171738] bg-white focus:outline-none focus:border-[#6754BD]"
            />
          </div>

          <div className="md:col-span-2 flex flex-col">
            <label htmlFor="stu-grade" className="text-sm font-semibold text-[#3B3659] mb-1.5">
              Calificación
            </label>
            <input
              id="stu-grade"
              type="number"
              value={gradeInput}
              onChange={(e) => setGradeInput(e.target.value)}
              placeholder="0 - 10"
              min={0}
              max={10}
              step={0.1}
              required
              className="h-11 border border-[#D3CFE5] rounded-xl px-3.5 text-sm font-mono-num text-[#171738] bg-white focus:outline-none focus:border-[#6754BD]"
            />
          </div>

          <div className="md:col-span-2">
            <button
              type="submit"
              className="w-full h-11 inline-flex items-center justify-center gap-1.5 px-4 rounded-xl bg-gradient-to-br from-[#6754BD] to-[#5040A0] text-white text-sm font-semibold shadow-md shadow-[#5040A0]/15 hover:translate-y-[-1px] transition-all cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Agregar</span>
            </button>
          </div>
        </form>
      </section>

      {/* Summary Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-[#E6E2F5] shadow-sm flex items-center gap-4">
          <div className="w-13 h-13 rounded-xl bg-[#EFEBFD] text-[#6754BD] flex items-center justify-center shrink-0">
            <Users className="w-6 h-6" aria-hidden="true" />
          </div>
          <div>
            <span className="block text-xs font-medium text-[#6B6682]">Total de alumnos</span>
            <strong className="font-mono-num text-2xl font-bold text-[#292750]">
              {students.length}
            </strong>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-[#E6E2F5] shadow-sm flex items-center gap-4">
          <div className="w-13 h-13 rounded-xl bg-[#EFEBFD] text-[#6754BD] flex items-center justify-center shrink-0">
            <Star className="w-6 h-6" aria-hidden="true" />
          </div>
          <div>
            <span className="block text-xs font-medium text-[#6B6682]">Promedio actual</span>
            <strong className="font-mono-num text-2xl font-bold text-[#5947AA]">
              {averageGrade}
            </strong>
          </div>
        </div>
      </section>

      {/* Student Roster Table */}
      <section className="bg-white rounded-2xl p-6 border border-[#E6E2F5] shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
          <div>
            <h3 className="font-display text-xl font-bold text-[#171738]">Lista de alumnos</h3>
            <p className="text-sm text-[#6B6682] mt-0.5">
              Los alumnos agregados se sincronizan automáticamente con el evaluador.
            </p>
          </div>

          <div className="w-full sm:w-72 h-11 border border-[#D3CFE5] rounded-xl flex items-center px-3.5 focus-within:border-[#6754BD]">
            <Search className="w-4 h-4 text-[#6754BD] mr-2.5 shrink-0" aria-hidden="true" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar alumno..."
              aria-label="Buscar alumno"
              className="w-full text-sm text-[#171738] bg-transparent focus:outline-none"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse">
            <thead>
              <tr className="bg-[#E5E0FA] text-[#352E5B]">
                <th className="text-left text-xs font-bold uppercase tracking-wider px-4 py-3.5 rounded-tl-xl w-14">
                  #
                </th>
                <th className="text-left text-xs font-bold uppercase tracking-wider px-4 py-3.5">
                  Nombre
                </th>
                <th className="text-left text-xs font-bold uppercase tracking-wider px-4 py-3.5">
                  Apellidos
                </th>
                <th className="text-left text-xs font-bold uppercase tracking-wider px-4 py-3.5">
                  Calificación
                </th>
                <th className="text-left text-xs font-bold uppercase tracking-wider px-4 py-3.5">
                  Estado
                </th>
                <th className="text-right text-xs font-bold uppercase tracking-wider px-4 py-3.5 rounded-tr-xl">
                  Acción
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAE7F3]">
              {filteredStudents.map((student, index) => {
                const passed = student.grade >= 6;
                return (
                  <tr key={student.id} className="hover:bg-[#FAF9FF] transition-colors">
                    <td className="px-4 py-3.5 text-sm font-mono-num text-[#6B6682]">
                      {index + 1}
                    </td>
                    <td className="px-4 py-3.5 text-sm font-medium text-[#292750]">
                      {student.firstName}
                    </td>
                    <td className="px-4 py-3.5 text-sm text-[#4D4866]">{student.lastName}</td>
                    <td className="px-4 py-3.5 text-sm font-mono-num font-bold text-[#5947AA]">
                      {student.grade.toFixed(1)}
                    </td>
                    <td className="px-4 py-3.5">
                      {passed ? (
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
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(student)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Eliminar</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {filteredStudents.length === 0 && (
          <div className="text-center py-12 text-[#6B6682]">
            <Users className="w-9 h-9 text-[#9E8EE0] mx-auto mb-2.5" aria-hidden="true" />
            <p className="text-sm font-medium">
              {students.length === 0
                ? 'No hay alumnos registrados.'
                : 'No hay alumnos que coincidan con tu búsqueda.'}
            </p>
          </div>
        )}
      </section>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Eliminar alumno"
        description={`¿Deseas eliminar a ${deleteTarget ? `${deleteTarget.firstName} ${deleteTarget.lastName}` : ''} de la lista del grupo?`}
        confirmLabel="Eliminar"
        onConfirm={() => {
          if (deleteTarget) {
            onDeleteStudent(deleteTarget.id);
            onNotify(
              'info',
              'Alumno eliminado',
              `${deleteTarget.firstName} ${deleteTarget.lastName} fue eliminado de la lista.`,
            );
          }
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
