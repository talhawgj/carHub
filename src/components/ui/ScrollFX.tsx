'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

/**
 * Global motion layer:
 *  - scroll-reveal for [data-reveal] and card-like elements (staggered by sibling index)
 *  - fade-up entrance for content that mounts late (e.g. after a data fetch)
 *  - pointer spotlight vars (--mx/--my) on cards
 * Everything is skipped for users who prefer reduced motion.
 */
const AUTO = '.car-card, .dashboard-card, .slab-hover';
const TARGETS = `[data-reveal], ${AUTO}`;

export default function ScrollFX() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const timers = new Set<number>();
    const reveal = (el: HTMLElement) => {
      el.classList.add('in');
      const t = window.setTimeout(() => {
        el.classList.remove('rv', 'rv-left', 'rv-right', 'rv-zoom', 'in');
        timers.delete(t);
      }, 1100 + parseInt(el.style.getPropertyValue('--d') || '0', 10));
      timers.add(t);
    };

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          io.unobserve(e.target);
          requestAnimationFrame(() => reveal(e.target as HTMLElement));
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }
    );

    const seen = new WeakSet<Element>();
    const prime = (el: HTMLElement, initial: boolean) => {
      if (seen.has(el)) return;
      seen.add(el);
      const siblings = el.parentElement ? Array.from(el.parentElement.children) : [];
      const idx = Math.min(siblings.indexOf(el), 8);
      const rect = el.getBoundingClientRect();
      const inView = rect.top < window.innerHeight * 0.92 && rect.bottom > 0;

      if (inView) {
        // Already visible. On first paint leave it alone (avoids a flash);
        // late-mounting content gets a staggered entrance instead.
        if (!initial) {
          el.style.setProperty('--i', String(idx));
          el.classList.add('enter');
          timers.add(window.setTimeout(() => el.classList.remove('enter'), 1400));
        }
        return;
      }
      el.style.setProperty('--d', `${idx * 70}ms`);
      el.classList.add('rv');
      const kind = el.dataset.reveal;
      if (kind === 'left') el.classList.add('rv-left');
      else if (kind === 'right') el.classList.add('rv-right');
      else if (kind === 'zoom') el.classList.add('rv-zoom');
      io.observe(el);
    };

    const scan = (root: ParentNode, initial: boolean) => {
      root.querySelectorAll<HTMLElement>(TARGETS).forEach((el) => prime(el, initial));
      if (root instanceof HTMLElement && root.matches(TARGETS)) prime(root, initial);
    };

    scan(document, true);

    const mo = new MutationObserver((muts) => {
      for (const m of muts) {
        m.addedNodes.forEach((n) => {
          if (n instanceof HTMLElement) scan(n, false);
        });
      }
    });
    mo.observe(document.body, { childList: true, subtree: true });

    // Pointer spotlight
    let raf = 0;
    const onMove = (ev: PointerEvent) => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const card = (ev.target as HTMLElement | null)?.closest?.(AUTO) as HTMLElement | null;
        if (!card) return;
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${ev.clientX - r.left}px`);
        card.style.setProperty('--my', `${ev.clientY - r.top}px`);
      });
    };
    document.addEventListener('pointermove', onMove, { passive: true });

    return () => {
      io.disconnect();
      mo.disconnect();
      document.removeEventListener('pointermove', onMove);
      if (raf) cancelAnimationFrame(raf);
      timers.forEach((t) => clearTimeout(t));
    };
  }, [pathname]);

  return null;
}
