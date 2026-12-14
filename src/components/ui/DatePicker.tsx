'use client';

import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { AnchoredPanel } from './Popover';

/* ---------- date helpers (all local time, ISO "YYYY-MM-DD" strings) ---------- */
const pad = (n: number) => String(n).padStart(2, '0');
export const toISODate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export function parseISODate(s?: string | null): Date | null {
  if (!s || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return null;
  const [y, m, d] = s.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.getMonth() === m - 1 ? dt : null;
}
const sameDay = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

const fmt = (d: Date) => d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });

interface CalendarProps {
  value: Date | null;
  onSelect: (d: Date) => void;
  min?: Date | null;
  max?: Date | null;
  /** Receives a day; return true to make it unselectable (e.g. Sundays). */
  isDisabled?: (d: Date) => boolean;
  /** Focus the current day on mount (for popovers). */
  autoFocusDay?: boolean;
}

/** Month grid with month/year jump and arrow-key navigation. Monday-first. */
export function Calendar({ value, onSelect, min, max, isDisabled, autoFocusDay }: CalendarProps) {
  const today = useMemo(() => startOfDay(new Date()), []);
  const [focus, setFocus] = useState<Date>(value ?? (min && min > today ? min : today));
  const [mode, setMode] = useState<'days' | 'months'>('days');
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!autoFocusDay) return;
    const raf = requestAnimationFrame(() => gridRef.current?.querySelector<HTMLElement>('[tabindex="0"]')?.focus({ preventScroll: true }));
    return () => cancelAnimationFrame(raf);
  }, [autoFocusDay]);

  const blocked = useCallback(
    (d: Date) => (min && d < startOfDay(min)) || (max && d > startOfDay(max)) || !!isDisabled?.(d),
    [min, max, isDisabled]
  );

  const first = new Date(focus.getFullYear(), focus.getMonth(), 1);
  const offset = (first.getDay() + 6) % 7; // Monday = 0
  const cells = Array.from({ length: 42 }, (_, i) => addDays(first, i - offset));

  const gotoMonth = (delta: number) => setFocus((f) => new Date(f.getFullYear(), f.getMonth() + delta, Math.min(f.getDate(), 28)));
  const canPrev = !min || new Date(focus.getFullYear(), focus.getMonth(), 0) >= startOfDay(min);
  const canNext = !max || new Date(focus.getFullYear(), focus.getMonth() + 1, 1) <= startOfDay(max);

  const move = (days: number) => {
    const next = addDays(focus, days);
    setFocus(next);
    requestAnimationFrame(() => gridRef.current?.querySelector<HTMLElement>(`[data-date="${toISODate(next)}"]`)?.focus());
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const map: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    if (e.key in map) { e.preventDefault(); e.stopPropagation(); move(map[e.key]); }
    else if (e.key === 'PageUp') { e.preventDefault(); gotoMonth(-1); }
    else if (e.key === 'PageDown') { e.preventDefault(); gotoMonth(1); }
  };

  const navBtn = 'inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-white/10 hover:text-slate-900 disabled:opacity-30 disabled:pointer-events-none';

  return (
    <div className="w-[17.5rem] max-w-full select-none p-3">
      <div className="mb-2 flex items-center justify-between">
        {mode === 'days' ? (
          <>
            <button type="button" className={navBtn} disabled={!canPrev} onClick={() => gotoMonth(-1)} aria-label="Previous month"><ChevronLeft className="h-4 w-4" /></button>
            <button type="button" onClick={() => setMode('months')} className="rounded-lg px-2 py-1 text-xs font-extrabold text-slate-900 hover:bg-white/10" aria-label="Choose month and year">
              {MONTHS[focus.getMonth()]} {focus.getFullYear()}
            </button>
            <button type="button" className={navBtn} disabled={!canNext} onClick={() => gotoMonth(1)} aria-label="Next month"><ChevronRight className="h-4 w-4" /></button>
          </>
        ) : (
          <>
            <button type="button" className={navBtn} onClick={() => setFocus(new Date(focus.getFullYear() - 1, focus.getMonth(), 1))} aria-label="Previous year"><ChevronLeft className="h-4 w-4" /></button>
            <span className="text-xs font-extrabold text-slate-900">{focus.getFullYear()}</span>
            <button type="button" className={navBtn} onClick={() => setFocus(new Date(focus.getFullYear() + 1, focus.getMonth(), 1))} aria-label="Next year"><ChevronRight className="h-4 w-4" /></button>
          </>
        )}
      </div>

      {mode === 'months' ? (
        <div className="grid grid-cols-3 gap-1.5">
          {MONTHS.map((m, i) => (
            <button
              key={m} type="button"
              onClick={() => { setFocus(new Date(focus.getFullYear(), i, 1)); setMode('days'); }}
              className={`rounded-xl py-2.5 text-xs font-bold ${i === focus.getMonth() ? 'bg-orange-500 text-[var(--on-mint)]' : 'text-slate-700 hover:bg-white/10'}`}
            >
              {m.slice(0, 3)}
            </button>
          ))}
        </div>
      ) : (
        <div ref={gridRef} onKeyDown={onKey} role="grid" aria-label={`${MONTHS[focus.getMonth()]} ${focus.getFullYear()}`}>
          <div className="mb-1 grid grid-cols-7 text-center">
            {WEEKDAYS.map((w) => <span key={w} className="py-1 text-[10px] font-extrabold uppercase text-slate-500">{w}</span>)}
          </div>
          <div className="grid grid-cols-7 gap-y-0.5">
            {cells.map((d) => {
              const inMonth = d.getMonth() === focus.getMonth();
              const off = blocked(d);
              const isSel = !!value && sameDay(d, value);
              const isToday = sameDay(d, today);
              return (
                <button
                  key={d.toISOString()}
                  type="button"
                  data-date={toISODate(d)}
                  disabled={off}
                  tabIndex={sameDay(d, focus) ? 0 : -1}
                  aria-label={fmt(d)}
                  aria-pressed={isSel}
                  aria-current={isToday ? 'date' : undefined}
                  onClick={() => onSelect(d)}
                  className={`mx-auto flex h-9 w-9 items-center justify-center rounded-xl text-xs font-bold transition ${
                    isSel
                      ? 'bg-orange-500 text-[var(--on-mint)] shadow-[0_2px_0_var(--edge-orange)]'
                      : off
                      ? 'text-slate-400/40 line-through decoration-transparent cursor-not-allowed'
                      : inMonth
                      ? 'text-slate-800 hover:bg-white/10'
                      : 'text-slate-500/60 hover:bg-white/5'
                  } ${isToday && !isSel ? 'ring-1 ring-orange-500/60' : ''}`}
                >
                  {d.getDate()}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

interface DatePickerProps {
  /** ISO date string, "YYYY-MM-DD" (or empty). */
  value: string;
  onChange: (value: string) => void;
  min?: string;
  max?: string;
  isDisabled?: (d: Date) => boolean;
  placeholder?: string;
  name?: string;
  disabled?: boolean;
  required?: boolean;
  /** Show a clear (×) button when a value is set. */
  clearable?: boolean;
  className?: string;
  id?: string;
  'aria-label'?: string;
}

/** Date field that opens a custom calendar popover. Replaces <input type="date">. */
export function DatePicker({
  value, onChange, min, max, isDisabled, placeholder = 'Select date', name, disabled, required,
  clearable, className = 'form-input w-full !px-3.5 !py-2.5 !text-xs !font-medium', id, 'aria-label': ariaLabel,
}: DatePickerProps) {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const date = parseISODate(value);
  const close = useCallback(() => setOpen(false), []);

  return (
    <div className="relative">
      {name && <input type="hidden" name={name} value={value} required={required} />}
      <button
        ref={triggerRef}
        id={id}
        type="button"
        disabled={disabled}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={ariaLabel}
        onClick={() => setOpen((o) => !o)}
        className={`${className} flex items-center justify-between gap-2 text-left cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 ${clearable && date ? '!pr-9' : ''}`}
      >
        <span className={`truncate ${date ? '' : 'text-[#6f9391]'}`}>{date ? fmt(date) : placeholder}</span>
        <CalendarIcon className="h-4 w-4 shrink-0 text-slate-400" aria-hidden />
      </button>
      {clearable && date && !disabled && (
        <button type="button" onClick={() => onChange('')} aria-label="Clear date" className="absolute right-9 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700">
          <X className="h-3.5 w-3.5" />
        </button>
      )}
      <AnchoredPanel open={open} anchorRef={triggerRef} onClose={close} minWidth={280} fit maxHeight={420} role="dialog" label="Choose date" autoFocus={false}>
        <Calendar
          autoFocusDay
          value={date}
          min={parseISODate(min)}
          max={parseISODate(max)}
          isDisabled={isDisabled}
          onSelect={(d) => { onChange(toISODate(d)); close(); triggerRef.current?.focus(); }}
        />
      </AnchoredPanel>
    </div>
  );
}
