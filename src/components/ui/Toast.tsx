'use client';

import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

type Kind = 'success' | 'error' | 'info';
interface ToastItem { id: number; kind: Kind; message: string }
interface ToastApi { toast: (message: string, kind?: Kind) => void }

const Ctx = createContext<ToastApi>({ toast: () => {} });
export const useToast = () => useContext(Ctx);

const STYLE: Record<Kind, { Icon: typeof Info; edge: string; color: string }> = {
  success: { Icon: CheckCircle2, edge: '#a7f3d0', color: '#047857' },
  error: { Icon: AlertCircle, edge: '#fecdd3', color: '#be123c' },
  info: { Icon: Info, edge: '#bae6fd', color: '#0369a1' },
};

/** Replaces native alert(). Errors are announced assertively, others politely. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const next = useRef(0);

  const dismiss = useCallback((id: number) => setItems((p) => p.filter((t) => t.id !== id)), []);
  const toast = useCallback(
    (message: string, kind: Kind = 'info') => {
      const id = ++next.current;
      setItems((p) => [...p.slice(-3), { id, kind, message }]);
      setTimeout(() => dismiss(id), kind === 'error' ? 6000 : 4000);
    },
    [dismiss]
  );

  return (
    <Ctx.Provider value={{ toast }}>
      {children}
      <div className="fixed top-24 right-4 z-[300] flex w-[min(22rem,calc(100vw-2rem))] flex-col gap-3">
        {items.map((t) => {
          const { Icon, edge, color } = STYLE[t.kind];
          return (
            <div
              key={t.id}
              role={t.kind === 'error' ? 'alert' : 'status'}
              className="animate-fade-in-up flex items-start gap-3 rounded-2xl bg-white p-4 text-sm font-semibold text-slate-800"
              style={{ boxShadow: `0 4px 0 ${edge}, 0 16px 32px rgba(10,26,51,.2)` }}
            >
              <Icon className="mt-0.5 h-5 w-5 shrink-0" style={{ color }} />
              <p className="flex-1">{t.message}</p>
              <button onClick={() => dismiss(t.id)} aria-label="Dismiss" className="text-slate-400 hover:text-slate-700">
                <X className="h-4 w-4" />
              </button>
            </div>
          );
        })}
      </div>
    </Ctx.Provider>
  );
}
