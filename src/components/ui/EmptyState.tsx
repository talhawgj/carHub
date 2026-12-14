import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: ReactNode;
}

/** Isometric stacked-tile illustration + copy. Server-component safe. */
export function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="slab mx-auto max-w-lg px-6 py-14 text-center">
      <div aria-hidden className="relative mx-auto mb-8 h-24 w-24" style={{ perspective: 600 }}>
        <div className="absolute inset-0" style={{ transform: 'rotateX(58deg) rotateZ(-38deg)', transformStyle: 'preserve-3d' }}>
          <div className="absolute inset-2 rounded-2xl bg-[var(--well-bg)]" style={{ boxShadow: '0 8px 0 #cdd7e8' }} />
          <div
            className="float-slow absolute inset-2 flex items-center justify-center rounded-2xl bg-white"
            style={{ translate: '0 0 34px', boxShadow: '0 8px 0 #cdd7e8, 0 20px 24px rgba(0,0,0,.18)' }}
          >
            <Icon className="h-9 w-9 text-orange-500" />
          </div>
        </div>
      </div>
      <h3 className="font-display text-lg font-extrabold text-slate-900">{title}</h3>
      {description && <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">{description}</p>}
      {action && <div className="mt-6 flex justify-center">{action}</div>}
    </div>
  );
}
