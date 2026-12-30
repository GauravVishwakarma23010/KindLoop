import React from 'react';
import { CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function ToastContainer() {
  const { toasts, dismissToast } = useApp();
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-[60] flex w-80 max-w-[calc(100vw-2.5rem)] flex-col gap-2 no-print">
      {toasts.map((t) => {
        const icon =
          t.type === 'warning' ? (
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-500" />
          ) : t.type === 'info' ? (
            <Info className="h-4 w-4 shrink-0 text-sky-500" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-brand" />
          );
        return (
          <div
            key={t.id}
            className="flex items-start gap-2.5 rounded-xl border border-line bg-surface p-3.5 text-sm shadow-xl animate-fade-up"
          >
            {icon}
            <p className="flex-1 text-xs font-medium leading-relaxed text-ink">{t.message}</p>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              className="text-ink-muted hover:text-ink cursor-pointer"
              aria-label="Dismiss notification"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
