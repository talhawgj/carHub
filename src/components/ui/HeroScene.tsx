'use client';

import Link from 'next/link';
import { Gavel, ShieldCheck, TrendingUp } from 'lucide-react';
import { Tilt } from './Tilt';
import { ScoreRing } from './ScoreRing';
import { AuctionTimer } from '@/components/auctions/AuctionCard';

export interface HeroSceneData {
  slug: string;
  title: string;
  image: string;
  currentBid: number;
  endsAt: string;
  score: number;
}

/**
 * Layered 2.5D hero: an isometric floor, a tilted car card, and floating
 * chips at different depths. Depth is decorative; all info is also text.
 */
export function HeroScene({ data }: { data: HeroSceneData }) {
  return (
    <div className="relative mx-auto w-full max-w-[34rem] py-10" style={{ perspective: 'var(--persp)' }}>
      {/* floor */}
      <div
        aria-hidden
        className="iso-grid absolute inset-x-0 bottom-0 h-40 rounded-[40%] opacity-80"
        style={{ transform: 'rotateX(62deg) scale(1.1)', maskImage: 'radial-gradient(closest-side, #000 40%, transparent)' }}
      />
      <div aria-hidden className="absolute left-1/2 bottom-6 h-8 w-3/4 -translate-x-1/2 rounded-full bg-black/40 blur-2xl" />

      {/* back layer card for stacked depth */}
      <div
        aria-hidden
        className="absolute inset-x-8 top-4 bottom-12 rounded-[26px] bg-white/10 border border-white/15"
        style={{ transform: 'translateZ(-60px) rotateY(-10deg) rotateX(4deg) translateX(-24px)' }}
      />

      <Tilt max={7} className="rounded-[26px]">
        <Link
          href={`/auctions/${data.slug}`}
          className="block overflow-hidden rounded-[26px] bg-white"
          style={{
            transform: 'rotateY(-10deg) rotateX(4deg)',
            boxShadow: '0 6px 0 var(--edge-white), 0 30px 60px rgba(0,0,0,.45)',
          }}
        >
          <div className="relative aspect-[4/3]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={data.image} alt={data.title} className="h-full w-full object-cover" fetchPriority="high" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
            <span className="absolute left-4 top-4 chip-3d" style={{ color: 'var(--orange-light)' }}>
              <span className="h-2 w-2 rounded-full bg-orange-500 animate-pulse" /> LIVE AUCTION
            </span>
            <div className="absolute bottom-4 left-4 right-4 text-white">
              <p className="font-display text-lg font-extrabold leading-tight">{data.title}</p>
            </div>
          </div>
        </Link>

        {/* floating chips: different translateZ = parallax under tilt */}
        <div className="absolute -left-4 top-1/3 float-slow sm:-left-10" style={{ translate: '0 0 90px' }}>
          <div className="rounded-2xl bg-white p-3 shadow-[0_5px_0_var(--edge-white),0_24px_40px_rgba(0,0,0,.35)]">
            <p className="flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
              <TrendingUp className="h-3 w-3 text-emerald-500" /> Current bid
            </p>
            <p className="font-display text-xl font-extrabold text-[#f0f5f0] tabular">
              PKR {data.currentBid.toLocaleString()}
            </p>
          </div>
        </div>

        <div className="absolute -right-3 -top-4 float-med sm:-right-8" style={{ translate: '0 0 70px' }}>
          <div className="rounded-2xl bg-white p-2 shadow-[0_5px_0_var(--edge-white),0_24px_40px_rgba(0,0,0,.35)]">
            <ScoreRing score={data.score} size={60} />
          </div>
        </div>

        <div className="absolute -bottom-5 right-4 float-slow" style={{ translate: '0 0 110px' }}>
          <div className="flex items-center gap-2 rounded-2xl bg-[var(--bg)] px-3 py-2 text-white shadow-[0_5px_0_var(--edge-navy),0_24px_40px_rgba(0,0,0,.4)]">
            <Gavel className="h-4 w-4 text-orange-400" />
            <AuctionTimer endsAt={data.endsAt} variant="dark" />
          </div>
        </div>

        <div className="absolute -bottom-6 left-2 float-med" style={{ translate: '0 0 60px' }}>
          <span className="chip-3d" style={{ color: '#4ade80' }}>
            <ShieldCheck className="h-3.5 w-3.5" /> 200-pt verified
          </span>
        </div>
      </Tilt>
    </div>
  );
}
