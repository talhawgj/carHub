import Link from 'next/link';
import type { ReactNode } from 'react';
import { Car, Gavel, ShieldCheck, BadgeCheck } from 'lucide-react';

/**
 * Split auth layout: layered 2.5D scene on the left (desktop only),
 * well-style form on a floating slab on the right.
 */
export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen grid lg:grid-cols-[1fr_1.1fr]">
      <aside className="hero-shell relative hidden lg:flex flex-col justify-between p-12 text-white overflow-hidden">
        <div aria-hidden className="iso-grid absolute inset-0 opacity-70" />
        <Link href="/" className="relative flex items-center gap-3 font-display text-2xl font-extrabold">
          <span className="w-11 h-11 rounded-xl bg-gradient-to-tr from-orange-500 to-amber-500 flex items-center justify-center shadow-[0_3px_0_#2f8f6e]">
            <Car className="w-6 h-6" />
          </span>
          CarMandi
        </Link>

        {/* stacked isometric tiles */}
        <div aria-hidden className="relative mx-auto my-10 h-72 w-72" style={{ perspective: 900 }}>
          <div className="absolute inset-0" style={{ transform: 'rotateX(58deg) rotateZ(-38deg)', transformStyle: 'preserve-3d' }}>
            {[
              { Icon: Car, color: '#86e0bc', z: 0, label: 'List' },
              { Icon: ShieldCheck, color: '#4ade80', z: 46, label: 'Verify' },
              { Icon: Gavel, color: '#e8b052', z: 92, label: 'Bid' },
            ].map(({ Icon, color, z }, i) => (
              <div
                key={i}
                className={`absolute inset-6 rounded-3xl flex items-center justify-center ${i === 1 ? 'float-med' : 'float-slow'}`}
                style={{
                  translate: `0 0 ${z}px`,
                  background: '#153a41',
                  boxShadow: '0 10px 0 #04141a, 0 30px 40px rgba(0,0,0,.35)',
                }}
              >
                <Icon className="w-14 h-14" style={{ color }} />
              </div>
            ))}
          </div>
        </div>

        <div className="relative space-y-3 max-w-sm">
          <h2 className="text-3xl font-extrabold leading-tight tracking-tight">
            Every car verified.
            <br />
            <span className="text-orange-400">Every bid transparent.</span>
          </h2>
          <p className="flex items-center gap-2 text-sm text-[#b8ccc9]">
            <BadgeCheck className="w-4 h-4 text-emerald-400" /> 200-point Autofy inspections on every lot
          </p>
        </div>
      </aside>

      <main className="flex items-center justify-center px-4 py-12">
        <div className="slab !rounded-3xl w-full max-w-md p-8 sm:p-10 space-y-6">{children}</div>
      </main>
    </div>
  );
}
