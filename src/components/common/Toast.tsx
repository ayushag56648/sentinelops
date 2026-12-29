import React from 'react';
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { useSoc } from '../../context/SocContext';

const ICONS = {
  success: CheckCircle2,
  info: Info,
  warning: AlertTriangle,
  error: XCircle,
};

const STYLES = {
  success: 'border-emerald-500/30 bg-[#0F1A24] text-emerald-300',
  info: 'border-blue-500/30 bg-[#0F172A] text-blue-300',
  warning: 'border-amber-500/30 bg-[#1B1920] text-amber-300',
  error: 'border-rose-500/30 bg-[#1D1320] text-rose-300',
};

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useSoc();
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-[60] flex w-full max-w-sm flex-col gap-2 pointer-events-none">
      {toasts.map((t) => {
        const Icon = ICONS[t.variant];
        return (
          <div
            key={t.id}
            className={`pointer-events-auto flex items-start gap-2.5 rounded-lg border px-3.5 py-2.5 shadow-xl animate-fade-in ${STYLES[t.variant]}`}
          >
            <Icon className="mt-0.5 h-4 w-4 shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-slate-100">{t.title}</p>
              {t.description && <p className="mt-0.5 text-[11px] text-slate-400">{t.description}</p>}
            </div>
            <button
              onClick={() => dismissToast(t.id)}
              className="rounded p-0.5 text-slate-400 hover:bg-slate-800 hover:text-slate-100"
              aria-label="Dismiss notification"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
