'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}

/** Native <dialog>: focus trap, Esc to close and inert background come for free. */
export function Modal({ open, onClose, title, children }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => { if (e.target === ref.current) onClose(); }}
      aria-label={title}
      className="modal-3d m-auto w-[min(32rem,calc(100vw-2rem))] rounded-3xl p-0"
    >
      <div className="flex items-center justify-between bg-gradient-to-br from-[var(--surface)] to-[var(--bg)] px-6 py-4 text-white">
        <h2 className="font-display text-lg font-extrabold">{title}</h2>
        <button onClick={onClose} aria-label="Close" className="rounded-lg p-1 hover:bg-white/10">
          <X className="h-5 w-5" />
        </button>
      </div>
      <div className="p-6">{children}</div>
    </dialog>
  );
}
