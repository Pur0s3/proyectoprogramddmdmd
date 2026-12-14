import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import type { ToastMessage } from '../types/rubriclass';

interface FeedbackToastProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export function FeedbackToast({ toasts, onDismiss }: FeedbackToastProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full px-4 sm:px-0 pointer-events-none"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const Icon =
          toast.type === 'success'
            ? CheckCircle2
            : toast.type === 'error'
              ? AlertCircle
              : Info;
        const accentClass =
          toast.type === 'success'
            ? 'text-emerald-700 bg-emerald-50 border-emerald-200'
            : toast.type === 'error'
              ? 'text-rose-700 bg-rose-50 border-rose-200'
              : 'text-[#5947AA] bg-[#EFEBFD] border-[#D4CBF5]';

        return (
          <div
            key={toast.id}
            role="status"
            className="pointer-events-auto bg-white border border-[#DCD7EE] rounded-xl p-4 shadow-lg shadow-[#292750]/10 flex items-start gap-3"
          >
            <div className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${accentClass}`}>
              <Icon className="w-4 h-4" aria-hidden="true" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-[#171738]">{toast.title}</p>
              {toast.description && (
                <p className="text-xs text-[#625D7D] mt-0.5 leading-relaxed">{toast.description}</p>
              )}
              {toast.actionLabel && toast.onAction && (
                <button
                  type="button"
                  onClick={() => {
                    toast.onAction?.();
                    onDismiss(toast.id);
                  }}
                  className="mt-2 text-xs font-semibold text-[#5B46B6] hover:underline cursor-pointer"
                >
                  {toast.actionLabel}
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Cerrar notificación"
              className="text-[#77728B] hover:text-[#171738] p-1 rounded-md cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
