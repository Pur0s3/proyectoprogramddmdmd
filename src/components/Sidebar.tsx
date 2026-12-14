import { useState } from 'react';
import {
  BarChart3,
  CheckSquare,
  GraduationCap,
  Home,
  Menu,
  PlusCircle,
  Users,
  X,
} from 'lucide-react';
import type { AppPage } from '../types/rubriclass';
import { PWAInstallButton } from './PWAInstallButton';

interface SidebarProps {
  activePage: AppPage;
  onNavigate: (page: AppPage) => void;
  rubricsCount: number;
  studentsCount: number;
  onExportBackup: () => void;
}

const NAV_ITEMS: { id: AppPage; label: string; icon: typeof Home }[] = [
  { id: 'inicio', label: 'Inicio', icon: Home },
  { id: 'crear', label: 'Crear rúbrica', icon: PlusCircle },
  { id: 'evaluar', label: 'Evaluar', icon: CheckSquare },
  { id: 'resultados', label: 'Resultados', icon: BarChart3 },
  { id: 'alumnos', label: 'Alumnos', icon: Users },
];

export function Sidebar({
  activePage,
  onNavigate,
  rubricsCount,
  studentsCount,
  onExportBackup,
}: SidebarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSelect = (page: AppPage) => {
    onNavigate(page);
    setMobileOpen(false);
  };

  return (
    <>
      {/* Mobile Top Bar (compact <= 15% viewport height) */}
      <header className="lg:hidden sticky top-0 z-30 h-14 bg-[#292750] text-white px-4 flex items-center justify-between border-b border-white/10">
        <button
          type="button"
          onClick={() => handleSelect('inicio')}
          className="flex items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 rounded-lg px-1 py-0.5"
        >
          <GraduationCap className="w-6 h-6 text-[#B8AAFF] shrink-0" aria-hidden="true" />
          <span className="font-display font-bold text-lg tracking-tight whitespace-nowrap shrink-0">
            RubriClass
          </span>
        </button>

        <div className="flex items-center gap-2">
          <PWAInstallButton variant="compact" onExportBackup={onExportBackup} />
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={mobileOpen}
            className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-white/10 hover:bg-white/15 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-x-0 top-14 z-30 bg-[#292750] text-white border-b border-white/15 px-4 py-3 shadow-lg"
          role="navigation"
          aria-label="Navegación principal"
        >
          <nav className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-[15px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-[#7761D9] text-white'
                      : 'text-white/85 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      )}

      {/* Desktop Fixed Sidebar */}
      <aside
        className="hidden lg:flex flex-col justify-between fixed left-0 top-0 bottom-0 w-[248px] bg-gradient-to-b from-[#292750] to-[#39356D] text-white px-4 py-7 z-20"
        aria-label="Navegación principal"
      >
        <div>
          <button
            type="button"
            onClick={() => handleSelect('inicio')}
            className="w-full flex flex-col items-center text-center mb-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 rounded-xl py-2"
          >
            <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center mb-2.5">
              <GraduationCap className="w-7 h-7 text-[#C8BEFF]" aria-hidden="true" />
            </div>
            <span className="font-display text-2xl font-bold tracking-tight whitespace-nowrap shrink-0">
              RubriClass
            </span>
          </button>

          <nav className="flex flex-col gap-2">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  className={`w-full flex items-center gap-3.5 px-4 py-3.5 rounded-xl text-[15px] font-medium transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 ${
                    isActive
                      ? 'bg-gradient-to-r from-[#8872E9] to-[#7761D9] text-white shadow-md shadow-black/15'
                      : 'text-white/85 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-3 pt-4 border-t border-white/10">
          <div className="px-2 text-xs text-white/70 space-y-1">
            <div className="flex items-center justify-between tabular-nums">
              <span>Rúbricas guardadas</span>
              <span className="font-mono-num text-white font-semibold">{rubricsCount}</span>
            </div>
            <div className="flex items-center justify-between tabular-nums">
              <span>Alumnos registrados</span>
              <span className="font-mono-num text-white font-semibold">{studentsCount}</span>
            </div>
          </div>

          <div className="space-y-2">
            <PWAInstallButton variant="sidebar" onExportBackup={onExportBackup} />
          </div>
        </div>
      </aside>
    </>
  );
}
