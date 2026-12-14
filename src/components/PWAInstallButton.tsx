import { useEffect, useState } from 'react';
import { Download, ExternalLink, FileDown, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  onExportBackup?: () => void;
  variant?: 'sidebar' | 'compact';
}

export function PWAInstallButton({
  onExportBackup,
  variant = 'sidebar',
}: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuideModal, setShowGuideModal] = useState(false);

  useEffect(() => {
    if (!showGuideModal) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowGuideModal(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showGuideModal]);

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuideModal(true);
  };

  const isInIframe = typeof window !== 'undefined' && window.self !== window.top;
  const appUrl = typeof window !== 'undefined' ? window.location.href : '/';

  if (isInstalled && !onExportBackup) {
    return null;
  }

  return (
    <>
      {!isInstalled && (
        <button
          type="button"
          onClick={handleClick}
          className={
            variant === 'compact'
              ? 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#7761D9] hover:bg-[#8872E9] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0'
              : 'w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-white/12 hover:bg-white/20 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0'
          }
        >
          <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Instalar app</span>
        </button>
      )}

      {onExportBackup && variant === 'sidebar' && (
        <button
          type="button"
          onClick={onExportBackup}
          className="w-full flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl border border-white/15 hover:bg-white/10 text-white/90 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <FileDown className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Exportar datos (.json)</span>
        </button>
      )}

      {showGuideModal && (
        <div
          className="fixed inset-0 z-50 bg-[#171738]/60 flex items-center justify-center p-4"
          onClick={() => setShowGuideModal(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="install-guide-title"
        >
          <div
            className="w-full max-w-md bg-white text-[#171738] rounded-2xl p-6 shadow-xl border border-[#E4E0F3] relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setShowGuideModal(false)}
              aria-label="Cerrar instrucciones"
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-[#EFEBFD] hover:bg-[#E1DAFA] text-[#5947AA] flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3 mb-4 pr-8">
              <div className="w-10 h-10 rounded-xl bg-[#EFEBFD] text-[#5B46B6] flex items-center justify-center shrink-0">
                <Smartphone className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h3 id="install-guide-title" className="font-display text-lg font-bold">
                  Instalar RubriClass en tu dispositivo
                </h3>
                <p className="text-xs text-[#6B6682]">Funciona sin conexión como aplicación</p>
              </div>
            </div>

            {isIOS ? (
              <ol className="text-sm text-[#4D4866] space-y-2.5 list-decimal list-inside mb-5">
                <li>
                  Si estás en una vista previa, abre la app en Safari con el botón inferior.
                </li>
                <li>
                  Toca el botón <strong>Compartir</strong> en la barra inferior de Safari.
                </li>
                <li>
                  Desliza y selecciona <strong>Agregar a inicio</strong>.
                </li>
              </ol>
            ) : (
              <ol className="text-sm text-[#4D4866] space-y-2.5 list-decimal list-inside mb-5">
                {isInIframe && (
                  <li>
                    Abre RubriClass en una pestaña independiente del navegador (los navegadores no
                    permiten instalar apps dentro de una vista previa embebida).
                  </li>
                )}
                <li>
                  En Chrome o Edge, haz clic en el ícono de <strong>Instalar</strong> en la barra
                  de direcciones (o en el menú ⋮ &rarr; <em>Instalar RubriClass</em>).
                </li>
                <li>
                  Para descargar el código fuente completo del proyecto, usa el botón de descarga
                  en la barra superior del editor.
                </li>
              </ol>
            )}

            <div className="flex flex-col sm:flex-row gap-2.5">
              <a
                href={appUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#5B46B6] hover:bg-[#493790] text-white text-sm font-semibold transition-colors whitespace-nowrap"
              >
                <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Abrir en pestaña nueva</span>
              </a>
              {onExportBackup && (
                <button
                  type="button"
                  onClick={() => {
                    onExportBackup();
                    setShowGuideModal(false);
                  }}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[#D3CFE5] bg-white hover:bg-[#F5F4FB] text-[#3B3759] text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  <FileDown className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Exportar datos</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
