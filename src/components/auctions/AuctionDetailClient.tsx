'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/authContext';
import { getSupabaseClient } from '@/lib/supabase';
import { placeBid } from '@/app/actions/bid';
import { AuctionTimer } from '@/components/auctions/AuctionCard';
import { ScoreRing } from '@/components/ui/ScoreRing';
import { 
  ShieldCheck, 
  Flame, 
  Clock, 
  Gavel, 
  ArrowLeft, 
  CheckCircle, 
  AlertCircle, 
  ChevronRight, 
  Calendar, 
  MapPin, 
  Sparkles,
  Share2,
  Heart
} from 'lucide-react';

export function AuctionDetailClient({ initialAuction }: { initialAuction: any }) {
  const [auction, setAuction] = useState<any>(initialAuction);
  const [bids, setBids] = useState<any[]>(initialAuction.bids || []);
  const [activeImage, setActiveImage] = useState(0);
  const [bidAmount, setBidAmount] = useState<number>(
    (initialAuction.currentBid || 0) + (initialAuction.minIncrement || 25000)
  );
  const [isBidding, setIsBidding] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const { user } = useAuth();

  // Supabase Realtime subscription for live bidding
  useEffect(() => {
    if (!auction?.id) return;

    const supabase = getSupabaseClient();
    const channel = supabase
      .channel(`auction-room-${auction.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'bids',
          filter: `auction_id=eq.${auction.id}`,
        },
        (payload) => {
          const newBid = payload.new as any;
          setAuction((prev: any) => ({
            ...prev,
            currentBid: newBid.amount,
            bidCount: (prev.bidCount || 0) + 1,
          }));

          setBids((prev) => [
            {
              id: newBid.id,
              bidder: `Bidder ***${(newBid.bidder_id || '').slice(-4).toUpperCase()}`,
              amount: newBid.amount,
              time: 'Just now',
            },
            ...prev,
          ]);

          setBidAmount(newBid.amount + (auction.minIncrement || 25000));
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [auction?.id, auction?.minIncrement]);

  const handleQuickAdd = (increment: number) => {
    setBidAmount((prev) => prev + increment);
  };

  const handlePlaceBid = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (!user) {
      setFeedback({ type: 'error', message: 'Please sign in to place a bid on this vehicle.' });
      return;
    }

    const minRequired = (auction.currentBid || 0) + (auction.minIncrement || 25000);
    if (bidAmount < minRequired) {
      setFeedback({
        type: 'error',
        message: `Minimum next bid is PKR ${minRequired.toLocaleString()}`,
      });
      return;
    }

    setIsBidding(true);
    try {
      const res = await placeBid(auction.id, bidAmount);
      if (res.success) {
        setFeedback({
          type: 'success',
          message: `Bid of PKR ${bidAmount.toLocaleString()} submitted successfully!`,
        });
        setAuction((prev: any) => ({
          ...prev,
          currentBid: bidAmount,
          bidCount: (prev.bidCount || 0) + 1,
        }));
        setBids((prev) => [
          {
            id: Date.now().toString(),
            bidder: user.name || 'You',
            amount: bidAmount,
            time: 'Just now',
          },
          ...prev,
        ]);
        setBidAmount(bidAmount + (auction.minIncrement || 25000));
      } else {
        setFeedback({ type: 'error', message: res.message || 'Bid submission failed' });
      }
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Error occurred while placing bid' });
    } finally {
      setIsBidding(false);
    }
  };

  const images: string[] =
    auction.images && auction.images.length > 0
      ? auction.images
      : [
          'https://images.unsplash.com/photo-1606611013016-969c19ba27bb?auto=format&fit=crop&q=80&w=1200',
          'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&q=80&w=1200',
          'https://images.unsplash.com/photo-1550529599-73fbcc4ec436?auto=format&fit=crop&q=80&w=1200',
        ];

  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Navigation Breadcrumb */}
        <div className="flex items-center justify-between pb-6 mb-6 border-b border-slate-200">
          <Link
            href="/auctions"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-900 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to All Auctions</span>
          </Link>
          <div className="flex items-center gap-2">
            <button aria-label="Save to watchlist" className="btn-3d btn-3d-white !p-2.5 hover:!text-rose-600">
              <Heart className="w-4 h-4" />
            </button>
            <button aria-label="Share" className="btn-3d btn-3d-white !p-2.5">
              <Share2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Main Grid: Gallery & Details (Left) + Live Bidding Panel (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column (8 cols) */}
          <div className="lg:col-span-8 space-y-8">
            
            {/* Gallery Box */}
            <div className="slab !rounded-3xl overflow-hidden">
              <div className="relative h-[340px] sm:h-[460px] bg-slate-900">
                <img
                  src={images[activeImage]}
                  alt={auction.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-4 left-4 flex gap-2">
                  <span className="chip-3d" style={{ color: 'var(--orange-light)' }}>
                    <Flame className="w-3.5 h-3.5" />
                    <span>Live 14-Day Auction</span>
                  </span>
                  <span className="chip-3d" style={{ color: '#4ade80' }}>
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Autofy Certified {auction.inspectionScore || 9.2}/10</span>
                  </span>
                </div>
              </div>

              {/* Thumbnails */}
              <div className="p-4 well !rounded-none flex gap-3 overflow-x-auto">
                {images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImage(i)}
                    className={`relative w-20 h-16 rounded-xl overflow-hidden flex-shrink-0 border-2 transition-all ${
                      activeImage === i ? 'border-orange-500 -translate-y-1 shadow-[0_4px_0_var(--edge-orange)]' : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>

            {/* Vehicle Header & Specs */}
            <div className="slab !rounded-3xl p-6 sm:p-8 space-y-6">
              <div>
                <div className="flex items-center gap-2 text-xs font-bold text-slate-400 mb-1">
                  <span>Registered in {auction.city}</span> • <span>Lot #{auction.id.slice(0, 8)}</span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                  {auction.year} {auction.make} {auction.model} {auction.variant}
                </h1>
                <p className="text-sm text-slate-500 mt-1 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-orange-500" />
                  <span>Located in {auction.city}, Pakistan</span>
                </p>
              </div>

              {/* Specs Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-5 well !rounded-2xl">
                <div>
                  <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Mileage</p>
                  <p className="text-sm font-black text-slate-800 mt-0.5">
                    {(auction.mileage || 45000).toLocaleString()} km
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Transmission</p>
                  <p className="text-sm font-black text-slate-800 mt-0.5">
                    {auction.transmission || 'Automatic'}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Fuel Type</p>
                  <p className="text-sm font-black text-slate-800 mt-0.5 capitalize">
                    {auction.fuel_type || 'Gasoline'}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Body Color</p>
                  <p className="text-sm font-black text-slate-800 mt-0.5 capitalize">
                    {auction.color || 'White Pearl'}
                  </p>
                </div>
              </div>

              {/* Description */}
              <div>
                <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider mb-2">
                  Seller&apos;s Description
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {auction.description ||
                    'Bumper-to-bumper original condition. Carefully maintained with periodic dealership service logs. Single-owner vehicle with genuine mileage.'}
                </p>
              </div>
            </div>

            {/* Autofy 200-Point Inspection Section */}
            <div className="slab !rounded-3xl p-6 sm:p-8 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shadow-[0_3px_0_#a7f3d0]">
                    <ShieldCheck className="w-6 h-6 stroke-[2.5]" />
                  </div>
                  <div>
                    <h2 className="text-lg font-black text-slate-900 tracking-tight">
                      Autofy Certified Inspection
                    </h2>
                    <p className="text-xs text-slate-500">200+ checkpoints evaluated by certified automotive engineers</p>
                  </div>
                </div>
                <ScoreRing score={Number(auction.inspectionScore || 9.2)} size={76} className="self-start sm:self-auto" />
              </div>

              {/* Checkpoint Categories */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { title: 'Engine & Powertrain', score: '9.6/10', status: 'Flawless compression & cooling' },
                  { title: 'Transmission & Clutch', score: '9.3/10', status: 'Smooth gear shifts, no slippage' },
                  { title: 'Body Frame & Structure', score: '9.1/10', status: 'Non-accidental, original seals' },
                  { title: 'Brakes & Suspension', score: '8.9/10', status: '75% pad life remaining' },
                  { title: 'Electrical & AC', score: '9.4/10', status: 'Chilling AC, all electronics functional' },
                  { title: 'Tyres & Wheels', score: '8.8/10', status: '6.5mm tread depth on all 4 tyres' },
                ].map((item, idx) => (
                  <div key={idx} className="p-4 well !rounded-2xl space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-800">{item.title}</span>
                      <span className="text-xs font-black text-emerald-600 tabular">{item.score}</span>
                    </div>
                    <div className="h-2 rounded-full bg-white shadow-[inset_0_1px_2px_rgba(0,0,0,.2)] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-emerald-600"
                        style={{ width: `${parseFloat(item.score) * 10}%` }}
                      />
                    </div>
                    <p className="text-[11px] text-slate-500">{item.status}</p>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Right Column: Live Bidding Console (4 cols sticky) */}
          <div className="lg:col-span-4 lg:sticky lg:top-28 space-y-6">
            
            <div className="slab !rounded-3xl !border-2 !border-[color:var(--surface)] !shadow-[0_6px_0_var(--edge-navy),0_28px_48px_rgba(0,0,0,.25)] p-6 sm:p-7 space-y-5">
              
              {/* Header: Highest Bid */}
              <div className="text-center well p-4">
                <span className="text-[11px] font-extrabold uppercase tracking-widest text-slate-400">
                  Current Highest Bid
                </span>
                <div className="font-display text-3xl sm:text-4xl font-extrabold text-[#f0f5f0] mt-1 tracking-tight tabular">
                  PKR {(auction.currentBid || 0).toLocaleString()}
                </div>
                <div className="flex items-center justify-center gap-2 mt-2">
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-600">
                    <Gavel className="w-3.5 h-3.5 text-orange-500" />
                    <span>{auction.bidCount || 0} Total Bids</span>
                  </span>
                  {auction.reserveMet && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-700">
                      Reserve Met
                    </span>
                  )}
                </div>
              </div>

              {/* Countdown Timer */}
              <div className="flex items-center justify-between p-3.5 well">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
                  <Clock className="w-4 h-4 text-orange-500" />
                  <span>Time Left:</span>
                </div>
                <AuctionTimer endsAt={auction.endsAt} />
              </div>

              {/* Feedback messages */}
              {feedback && (
                <div
                  className={`p-3.5 rounded-xl text-xs font-bold flex items-start gap-2 ${
                    feedback.type === 'success'
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                      : 'bg-rose-50 text-rose-800 border border-rose-200'
                  }`}
                >
                  {feedback.type === 'success' ? (
                    <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
                  )}
                  <span>{feedback.message}</span>
                </div>
              )}

              {/* Bidding Form */}
              <form onSubmit={handlePlaceBid} className="space-y-4">
                <div>
                  <div className="flex items-center justify-between text-xs font-bold text-slate-700 mb-1.5">
                    <label htmlFor="bid-amount">Your Max Bid (PKR)</label>
                    <span className="text-[11px] text-slate-400">
                      Min +PKR {(auction.minIncrement || 25000).toLocaleString()}
                    </span>
                  </div>

                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-extrabold text-slate-400">
                      Rs
                    </span>
                    <input
                      id="bid-amount"
                      type="number"
                      value={bidAmount}
                      onChange={(e) => setBidAmount(Number(e.target.value))}
                      min={(auction.currentBid || 0) + (auction.minIncrement || 25000)}
                      step={5000}
                      className="form-input !pl-12 !py-3 !text-base font-black tabular"
                    />
                  </div>
                </div>

                {/* Quick Increment Buttons */}
                <div className="grid grid-cols-4 gap-2">
                  {[25000, 50000, 100000, 250000].map((inc) => (
                    <button
                      key={inc}
                      type="button"
                      onClick={() => handleQuickAdd(inc)}
                      className="btn-3d btn-3d-white !py-1.5 !px-0 !text-[11px] !rounded-lg"
                    >
                      +{(inc / 1000).toFixed(0)}k
                    </button>
                  ))}
                </div>

                <button
                  type="submit"
                  disabled={isBidding}
                  className="btn-3d btn-3d-orange btn-3d-lg w-full"
                >
                  {isBidding ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Submitting Bid...</span>
                    </>
                  ) : (
                    <>
                      <Gavel className="w-5 h-5" />
                      <span>Place Bid Now</span>
                    </>
                  )}
                </button>
              </form>

              {/* Bidding Terms */}
              <p className="text-[11px] text-slate-400 text-center leading-relaxed">
                Bids are binding commitments under CarMandi rules. 2-minute soft-close anti-sniping protection is active.
              </p>
            </div>

            {/* Live Bid History Feed */}
            <div className="slab !rounded-3xl p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider">
                  Live Bid History ({bids.length})
                </h3>
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              </div>

              <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
                {bids.map((bid, idx) => (
                  <div
                    key={bid.id || idx}
                    className={`animate-fade-in-up flex items-center justify-between p-2.5 rounded-xl text-xs ${
                      idx === 0 ? 'bg-emerald-50 shadow-[0_2px_0_#a7f3d0]' : 'well'
                    }`}
                  >
                    <div>
                      <div className="font-bold text-slate-800">{bid.bidder}</div>
                      <div className="text-[10px] text-slate-400">{bid.time}</div>
                    </div>
                    <div className="font-black text-slate-900 tabular">
                      PKR {Number(bid.amount).toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
