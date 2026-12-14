'use client';

import { forwardRef, useCallback, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState, type ReactNode, type RefObject, type KeyboardEvent, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';

interface Pos { top?: number; bottom?: number; left: number; width: number; maxHeight: number }

interface AnchoredPanelProps {
  open: boolean;
  anchorRef: RefObject<HTMLElement | null>;
  onClose: () => void;
  children: ReactNode;
  /** Panel is at least as wide as the anchor; this sets a larger minimum. */
  minWidth?: number;
  /** Cap on the panel height before it scrolls. */
  maxHeight?: number;
  /** Fit the anchor width exactly instead of growing to content. */
  matchWidth?: boolean;
  /** Size to content (at `minWidth`) instead of at least the anchor's width, e.g. calendars. */
  fit?: boolean;
  className?: string;
  role?: string;
  label?: string;
  id?: string;
  onKeyDown?: (e: KeyboardEvent<HTMLDivElement>) => void;
  /** Move focus into the panel when it opens. Default true. */
  autoFocus?: boolean;
  /** Element to focus instead of the panel itself (e.g. a search box). */
  initialFocusRef?: RefObject<HTMLElement | null>;
}

const MARGIN = 8;
const GAP = 6;

/**
 * Floating panel anchored to an element, rendered in a portal so no ancestor's
 * overflow, transform or stacking context can clip or misplace it. It follows
 * the anchor on scroll/resize, flips above when there's no room below, and
 * only closes on a pointer press outside both the anchor and the panel, so the
 * click that opened it can never close it again.
 */
export const AnchoredPanel = forwardRef<HTMLDivElement, AnchoredPanelProps>(function AnchoredPanel(
  { open, anchorRef, onClose, children, minWidth = 0, maxHeight = 320, matchWidth = false, fit = false, className = '', role, label, id, onKeyDown, autoFocus = true, initialFocusRef },
  forwardedRef
) {
  const panelRef = useRef<HTMLDivElement>(null);
  useImperativeHandle(forwardedRef, () => panelRef.current as HTMLDivElement);
  const [pos, setPos] = useState<Pos | null>(null);
  const [container, setContainer] = useState<HTMLElement | null>(null);

  // Inside a modal <dialog> the top layer hides body-level content, so portal into it.
  useLayoutEffect(() => {
    if (!open) return;
    setContainer((anchorRef.current?.closest('dialog') as HTMLElement | null) ?? document.body);
  }, [open, anchorRef]);

  const place = useCallback(() => {
    const anchor = anchorRef.current;
    if (!anchor) return;
    const r = anchor.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.visualViewport?.height ?? window.innerHeight;
    const wanted = Math.max(r.width, minWidth);
    const width = Math.min(fit ? minWidth : matchWidth ? r.width : wanted, vw - MARGIN * 2);
    const left = Math.min(Math.max(MARGIN, r.left), vw - width - MARGIN);
    const below = vh - r.bottom - GAP - MARGIN;
    const above = r.top - GAP - MARGIN;
    const contentH = panelRef.current?.scrollHeight ?? maxHeight;
    const wantH = Math.min(contentH, maxHeight);
    const flip = below < Math.min(wantH, 220) && above > below;
    setPos(
      flip
        ? { bottom: window.innerHeight - r.top + GAP, left, width, maxHeight: Math.min(maxHeight, Math.max(120, above)) }
        : { top: r.bottom + GAP, left, width, maxHeight: Math.min(maxHeight, Math.max(120, below)) }
    );
  }, [anchorRef, matchWidth, fit, maxHeight, minWidth]);

  useLayoutEffect(() => {
    if (!open || !container) return;
    place();
  }, [open, container, place, children]);

  useEffect(() => {
    if (!open) return;
    let raf = 0;
    const schedule = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(place);
    };
    window.addEventListener('resize', schedule);
    window.addEventListener('scroll', schedule, true); // capture: catches nested scrollers
    window.visualViewport?.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', schedule);
      window.removeEventListener('scroll', schedule, true);
      window.visualViewport?.removeEventListener('resize', schedule);
    };
  }, [open, place]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (panelRef.current?.contains(t) || anchorRef.current?.contains(t)) return;
      onClose();
    };
    document.addEventListener('pointerdown', onDown, true);
    return () => document.removeEventListener('pointerdown', onDown, true);
  }, [open, onClose, anchorRef]);

  useEffect(() => {
    if (open && pos && autoFocus) (initialFocusRef?.current ?? panelRef.current)?.focus({ preventScroll: true });
    // focus once, when first positioned
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, !!pos]);

  if (!open || !container) return null;

  const style: CSSProperties = pos
    ? { position: 'fixed', top: pos.top, bottom: pos.bottom, left: pos.left, width: matchWidth ? pos.width : undefined, minWidth: pos.width, maxHeight: pos.maxHeight }
    : { position: 'fixed', top: 0, left: 0, visibility: 'hidden' };

  return createPortal(
    <div
      ref={panelRef}
      id={id}
      role={role}
      aria-label={label}
      tabIndex={-1}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.stopPropagation();
          onClose();
          anchorRef.current?.focus();
          return;
        }
        onKeyDown?.(e);
      }}
      style={style}
      className={`popover-panel z-[1000] overflow-y-auto overscroll-contain rounded-2xl border border-[var(--line)] bg-[var(--surface)] shadow-[0_18px_48px_rgba(0,0,0,.5)] outline-none ${className}`}
    >
      {children}
    </div>,
    container
  );
});
