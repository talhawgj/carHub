'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Clock, ShieldCheck, Flame, ChevronRight, MapPin } from 'lucide-react';
import { Tilt } from '@/components/ui/Tilt';

export function AuctionTimer({ endsAt, variant = 'light' }: { endsAt: string; variant?: 'light' | 'dark' | 'inline' }) {
  const [timeLeft, setTimeLeft] = useState<{ d: number; h: number; m: number; s: number; ended: boolean }>({
    d: 0,
    h: 0,
    m: 0,
    s: 0,
    ended: false,
  });

  useEffect(() => {
    const target = new Date(endsAt).getTime();

    const updateTimer = () => {
      const diff = target - Date.now();
      if (diff <= 0) {
        setTimeLeft({ d: 0, h: 0, m: 0, s: 0, ended: true });
        return;
      }
      setTimeLeft({
        d: Math.floor(diff / 86400000),
        h: Math.floor((diff % 86400000) / 3600000),
        m: Math.floor((diff % 3600000) / 60000),
        s: Math.floor((diff % 60000) / 1000),
        ended: false,
      });
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [endsAt]);

  const dark = variant === 'dark';

  if (timeLeft.ended) {
    return (
      <div className={`flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-lg ${dark ? 'text-[#b8ccc9]' : 'text-slate-500 well'}`}>
        <Clock className="w-3.5 h-3.5" />
        <span>Auction Closed</span>
      </div>
    );
  }

  const isUrgent = timeLeft.d === 0 && timeLeft.h < 3;
  const base = dark ? 'text-white' : variant === 'inline' ? (isUrgent ? 'text-rose-600' : 'text-slate-600') : isUrgent ? 'text-rose-600 well' : 'text-slate-700 well';

  return (
    <div className={`flex items-center gap-1.5 text-xs font-bold ${variant === 'inline' ? '' : 'px-2.5 py-1 rounded-lg'} tabular whitespace-nowrap ${base}`}>
      <Clock className={`w-3.5 h-3.5 ${isUrgent ? 'text-rose-500 animate-pulse' : dark ? 'text-orange-300' : 'text-slate-500'}`} />
      <span>
        {timeLeft.d > 0 && `${timeLeft.d}d `}
        {String(timeLeft.h).padStart(2, '0')}h {String(timeLeft.m).padStart(2, '0')}m {String(timeLeft.s).padStart(2, '0')}s
      </span>
    </div>
  );
}

export interface AuctionCardData {
  id: string;
  slug: string;
  make?: string;
  model?: string;
  year: number;
  variant?: string;
  city: string;
  currentBid: number;
  bidCount: number;
  endsAt: string;
  image?: string | null;
  inspectionScore?: number;
  reserveMet?: boolean;
}

export function AuctionCard({ auction }: { auction: AuctionCardData }) {
  const displayImage =
    auction.image ||
    'https://images.unsplash.com/photo-1606611013016-969c19ba27bb?auto=format&fit=crop&q=80&w=800';

  return (
    <Tilt max={4} className="h-full">
      <div className="group slab slab-hover overflow-hidden flex flex-col h-full">
        {/* Media */}
        <div className="relative h-44 sm:h-52 bg-slate-200 overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={displayImage}
            alt={`${auction.year} ${auction.make} ${auction.model}`}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            loading="lazy"
            onError={(e) => {
              const img = e.currentTarget;
              if (!img.dataset.fallback) {
                img.dataset.fallback = '1';
                img.src = 'https://images.unsplash.com/photo-1606611013016-969c19ba27bb?auto=format&fit=crop&q=80&w=800';
              }
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20 pointer-events-none" />

          <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
            <span className="chip-3d" style={{ color: 'var(--orange-light)' }}>
              <Flame className="w-3.5 h-3.5" />
              Live Auction
            </span>
            <span className="chip-3d" style={{ color: '#4ade80' }}>
              <ShieldCheck className="w-3.5 h-3.5" />
              {auction.inspectionScore ? `${auction.inspectionScore}/10` : 'Autofy Certified'}
            </span>
          </div>

          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 text-white text-xs font-semibold">
            <span className="glass !shadow-none inline-flex min-w-0 items-center gap-1 px-2.5 py-1 rounded-lg"><span className="sr-only">City:</span>
              <MapPin className="w-3 h-3 shrink-0" /> <span className="truncate">{auction.city}</span>
            </span>
            <span className="glass !shadow-none shrink-0 px-2.5 py-1 rounded-lg tabular">{auction.bidCount} bids</span>
          </div>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
          <div>
            <h3 className="font-extrabold text-slate-900 text-base sm:text-lg tracking-tight line-clamp-2 sm:line-clamp-1">
              {auction.year} {auction.make} {auction.model}
            </h3>
            <p className="text-xs font-medium text-slate-500 line-clamp-1">
              {auction.variant || 'Standard Edition'} • Verified Seller
            </p>
          </div>

          <div className="space-y-3">
            <div className="well p-3 space-y-2">
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">Current bid</p>
                <p className="font-display text-lg sm:text-xl font-extrabold text-[#f0f5f0] tabular">
                  PKR {(auction.currentBid || 0).toLocaleString()}
                </p>
              </div>
              <AuctionTimer endsAt={auction.endsAt} variant="inline" />
            </div>

            <Link href={`/auctions/${auction.slug}`} className="btn-3d btn-3d-orange w-full">
              <span>Bid Now</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </Tilt>
  );
}
