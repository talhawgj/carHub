'use client';

import { useCallback, useId, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

/**
 * Client-side pagination. `resetKey` (e.g. a string of the active filters)
 * sends the list back to page 1 whenever it changes. Put `id={anchorId}` on the
 * list container: changing page scrolls it back into view, whichever element
 * (window or an inner dashboard scroller) is doing the scrolling.
 */
export function usePagination<T>(items: T[], pageSize: number, resetKey: string = '') {
  const [state, setState] = useState({ page: 1, key: resetKey });
  const anchorId = useId();

  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const requested = state.key === resetKey ? state.page : 1;
  const page = Math.min(Math.max(1, requested), totalPages);

  const setPage = useCallback(
    (p: number) => {
      setState({ page: p, key: resetKey });
      requestAnimationFrame(() => {
        document.getElementById(anchorId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    },
    [resetKey, anchorId]
  );

  const start = (page - 1) * pageSize;
  return {
    pageItems: items.slice(start, start + pageSize),
    page,
    totalPages,
    total: items.length,
    from: items.length === 0 ? 0 : start + 1,
    to: Math.min(start + pageSize, items.length),
    setPage,
    anchorId,
  };
}

function pageList(page: number, total: number): (number | '…')[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const set = new Set([1, total, page - 1, page, page + 1]);
  const nums = [...set].filter((n) => n >= 1 && n <= total).sort((a, b) => a - b);
  const out: (number | '…')[] = [];
  nums.forEach((n, i) => {
    if (i > 0 && n - nums[i - 1] > 1) out.push('…');
    out.push(n);
  });
  return out;
}

interface PaginationProps {
  page: number;
  totalPages: number;
  total: number;
  from: number;
  to: number;
  onChange: (page: number) => void;
  label?: string;
}

export function Pagination({ page, totalPages, total, from, to, onChange, label = 'results' }: PaginationProps) {
  if (totalPages <= 1) return null;

  const btn =
    'inline-flex h-10 min-w-10 items-center justify-center rounded-xl px-3 text-xs font-bold transition disabled:opacity-40 disabled:pointer-events-none';
  const idle = 'well text-slate-600 hover:text-orange-600';

  return (
    <nav aria-label="Pagination" className="mt-10 flex flex-col items-center gap-3">
      <p className="text-xs text-slate-500">
        Showing <span className="font-bold text-slate-700">{from}–{to}</span> of{' '}
        <span className="font-bold text-slate-700">{total}</span> {label}
      </p>
      <div className="flex items-center gap-1.5">
        <button type="button" className={`${btn} ${idle}`} disabled={page === 1} onClick={() => onChange(page - 1)} aria-label="Previous page">
          <ChevronLeft className="h-4 w-4" />
          <span className="hidden sm:inline ml-1">Prev</span>
        </button>

        {/* Phones: compact indicator. Larger screens: numbered pages. */}
        <span className="px-3 text-xs font-bold text-slate-600 sm:hidden" aria-live="polite">
          Page {page} / {totalPages}
        </span>
        <div className="hidden sm:flex items-center gap-1.5">
          {pageList(page, totalPages).map((n, i) =>
            n === '…' ? (
              <span key={`gap-${i}`} className="px-1 text-slate-400" aria-hidden>…</span>
            ) : (
              <button
                key={n}
                type="button"
                onClick={() => onChange(n)}
                aria-label={`Page ${n}`}
                aria-current={n === page ? 'page' : undefined}
                className={`${btn} ${n === page ? 'bg-orange-500 text-white shadow-[0_3px_0_var(--edge-orange)]' : idle}`}
              >
                {n}
              </button>
            )
          )}
        </div>

        <button type="button" className={`${btn} ${idle}`} disabled={page === totalPages} onClick={() => onChange(page + 1)} aria-label="Next page">
          <span className="hidden sm:inline mr-1">Next</span>
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </nav>
  );
}
