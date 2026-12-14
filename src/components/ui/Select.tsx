'use client';

import { Children, type ChangeEvent, Fragment, isValidElement, useCallback, useEffect, useId, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactElement, type ReactNode } from 'react';
import { Check, ChevronDown, Search } from 'lucide-react';
import { AnchoredPanel } from './Popover';

export interface SelectOption {
  value: string;
  label: string;
  group?: string;
  disabled?: boolean;
}

/**
 * Typed as a native select change event so existing handlers keep compiling.
 * At runtime only `target.name` and `target.value` are provided.
 */
export type SelectChangeEvent = ChangeEvent<HTMLSelectElement>;

interface SelectProps {
  value: string | number;
  onChange: (e: SelectChangeEvent) => void;
  name?: string;
  options?: SelectOption[];
  /** Native-style <option>/<optgroup> children are also accepted. */
  children?: ReactNode;
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  /** Adds a filter box. Use for long lists (cities, makes). */
  searchable?: boolean;
  className?: string;
  style?: CSSProperties;
  id?: string;
  'aria-label'?: string;
}

/** Flattens <option>/<optgroup> children (including fragments and arrays) into options. */
function parseChildren(children: ReactNode, group?: string, out: SelectOption[] = []): SelectOption[] {
  Children.forEach(children, (child) => {
    if (!isValidElement(child)) return;
    const el = child as ReactElement<{ value?: string | number; children?: ReactNode; label?: string; disabled?: boolean }>;
    if (el.type === Fragment) parseChildren(el.props.children, group, out);
    else if (el.type === 'optgroup') parseChildren(el.props.children, el.props.label, out);
    else if (el.type === 'option') {
      const text = Children.toArray(el.props.children).join('');
      out.push({ value: String(el.props.value ?? text), label: text, group, disabled: el.props.disabled });
    }
  });
  return out;
}

export function Select({
  value, onChange, name = '', options, children, placeholder = 'Select…', disabled, required,
  searchable = false, className = '', style, id, 'aria-label': ariaLabel,
}: SelectProps) {
  const uid = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const typeahead = useRef({ text: '', t: 0 });
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);

  const all = useMemo(() => options ?? parseChildren(children), [options, children]);
  const current = String(value ?? '');
  const selected = all.find((o) => o.value === current);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? all.filter((o) => o.label.toLowerCase().includes(q)) : all;
  }, [all, query]);

  const close = useCallback(() => { setOpen(false); setQuery(''); }, []);

  const openList = () => {
    if (disabled) return;
    const idx = all.findIndex((o) => o.value === current);
    setActive(Math.max(0, idx));
    setOpen(true);
  };

  const choose = (o: SelectOption) => {
    if (o.disabled) return;
    onChange({ target: { name, value: o.value } } as unknown as SelectChangeEvent);
    close();
    triggerRef.current?.focus();
  };

  // keep the active option in view
  useEffect(() => {
    if (!open) return;
    listRef.current?.querySelector<HTMLElement>(`[data-idx="${active}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [active, open, visible.length]);

  const move = (delta: number, abs?: 'start' | 'end') => {
    const n = visible.length;
    if (!n) return;
    let i = abs === 'start' ? 0 : abs === 'end' ? n - 1 : Math.min(n - 1, Math.max(0, active + delta));
    // skip disabled
    const step = delta < 0 || abs === 'end' ? -1 : 1;
    while (visible[i]?.disabled && i + step >= 0 && i + step < n) i += step;
    setActive(i);
  };

  const onPanelKey = (e: KeyboardEvent<HTMLElement>) => {
    switch (e.key) {
      case 'ArrowDown': e.preventDefault(); move(1); break;
      case 'ArrowUp': e.preventDefault(); move(-1); break;
      case 'Home': if (!searchable) { e.preventDefault(); move(0, 'start'); } break;
      case 'End': if (!searchable) { e.preventDefault(); move(0, 'end'); } break;
      case 'Enter': e.preventDefault(); if (visible[active]) choose(visible[active]); break;
      case 'Tab': close(); break;
      default:
        if (!searchable && e.key.length === 1 && !e.ctrlKey && !e.metaKey) {
          const ta = typeahead.current;
          const now = e.timeStamp;
          ta.text = now - ta.t > 700 ? e.key.toLowerCase() : ta.text + e.key.toLowerCase();
          ta.t = now;
          const start = ta.text.length === 1 ? active + 1 : active;
          const order = [...visible.keys()].map((i) => (i + start) % visible.length);
          const hit = order.find((i) => visible[i].label.toLowerCase().startsWith(ta.text));
          if (hit !== undefined) setActive(hit);
        }
    }
  };

  const onTriggerKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) {
      e.preventDefault();
      if (!open) openList();
    }
  };

  const listId = `${uid}-list`;

  return (
    <>
      {name && <input type="hidden" name={name} value={current} required={required} />}
      <button
        ref={triggerRef}
        id={id}
        type="button"
        disabled={disabled}
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-label={ariaLabel}
        onClick={() => (open ? close() : openList())}
        onKeyDown={onTriggerKey}
        style={style}
        className={`${className} flex items-center justify-between gap-2 text-left cursor-pointer disabled:cursor-not-allowed disabled:opacity-60`}
      >
        <span className={`truncate ${selected ? '' : 'text-[#6f9391]'}`}>{selected ? selected.label : placeholder}</span>
        <ChevronDown className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden />
      </button>

      <AnchoredPanel
        open={open}
        anchorRef={triggerRef}
        onClose={close}
        minWidth={searchable ? 240 : 160}
        initialFocusRef={searchable ? searchRef : undefined}
        id={listId}
        role={searchable ? undefined : 'listbox'}
        label={ariaLabel}
        onKeyDown={onPanelKey}
        className="py-1.5"
      >
        {searchable && (
          <div className="sticky top-0 z-10 bg-[var(--surface)] px-2 pb-1.5 pt-1">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                ref={searchRef}
                value={query}
                onChange={(e) => { setQuery(e.target.value); setActive(0); }}
                placeholder="Search…"
                aria-label="Search options"
                className="form-input w-full !py-2 !pl-8 !pr-2 !text-xs"
              />
            </div>
          </div>
        )}
        <div ref={listRef} role={searchable ? 'listbox' : undefined}>
          {visible.length === 0 && <p className="px-4 py-6 text-center text-xs text-slate-500">No matches</p>}
          {visible.map((o, i) => {
            const header = o.group && o.group !== visible[i - 1]?.group ? o.group : null;
            const isSel = o.value === current;
            return (
              <Fragment key={`${o.group ?? ''}|${o.value}`}>
                {header && <p className="px-3.5 pb-1 pt-2.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-500">{header}</p>}
                <div
                  role="option"
                  aria-selected={isSel}
                  aria-disabled={o.disabled || undefined}
                  data-idx={i}
                  // pointerdown keeps focus where it is and avoids a blur-before-click race
                  onPointerDown={(e) => e.preventDefault()}
                  onClick={() => choose(o)}
                  onMouseMove={() => active !== i && setActive(i)}
                  className={`mx-1.5 flex cursor-pointer items-center justify-between gap-3 rounded-xl px-2.5 py-2 text-xs font-semibold ${
                    o.disabled ? 'opacity-40 cursor-not-allowed' : ''
                  } ${i === active ? 'bg-white/10' : ''} ${isSel ? 'text-orange-400' : 'text-slate-700'}`}
                >
                  <span className="truncate">{o.label}</span>
                  {isSel && <Check className="h-3.5 w-3.5 shrink-0" aria-hidden />}
                </div>
              </Fragment>
            );
          })}
        </div>
      </AnchoredPanel>
    </>
  );
}
