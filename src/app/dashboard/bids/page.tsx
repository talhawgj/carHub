'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getSupabaseClient } from '@/lib/supabase';
import { useAuth } from '@/lib/authContext';
import { 
  Gavel, 
  Flame, 
  Trophy, 
  Clock, 
  ArrowRight, 
  CheckCircle2, 
  AlertCircle, 
  ChevronRight,
  ExternalLink
} from 'lucide-react';

export default function MyBidsPage() {
  const { user } = useAuth();
  const [bids, setBids] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBids = async () => {
      if (!user) return;
      try {
        const supabase = getSupabaseClient();
        const { data, error } = await supabase
          .from('bids')
          .select(`
            id,
            amount,
            placed_at,
            auction:auctions (
              id,
              current_highest_bid,
              status,
              ends_at,
              winner_bid_id,
              listing:listings (
                id,
                year,
                variant,
                slug,
                city,
                makes ( name ),
                models ( name )
              )
            )
          `)
          .eq('bidder_id', user.id)
          .order('placed_at', { ascending: false });

        if (!error && data && data.length > 0) {
          // Group by auction so we show the user's highest bid per auction
          const auctionMap = new Map();
          data.forEach((item: any) => {
            const aId = item.auction?.id;
            if (!aId) return;
            if (!auctionMap.has(aId) || item.amount > auctionMap.get(aId).amount) {
              auctionMap.set(aId, item);
            }
          });

          const uniqueBids = Array.from(auctionMap.values()).map((b: any) => {
            const isWinning = b.amount >= (b.auction?.current_highest_bid || 0);
            return {
              ...b,
              isWinning,
            };
          });

          setBids(uniqueBids);
        } else {
          // Fallback demo data
          setBids([
            {
              id: 'demo-bid-1',
              amount: 4350000,
              placed_at: new Date().toISOString(),
              isWinning: true,
              auction: {
                id: 'demo-auc-1',
                current_highest_bid: 4350000,
                status: 'active',
                ends_at: new Date(Date.now() + 86400000 * 2).toISOString(),
                listing: {
                  year: 2023,
                  variant: '1.5 CVT',
                  city: 'Lahore',
                  slug: 'toyota-yaris-ativ-x-2023',
                  makes: { name: 'Toyota' },
                  models: { name: 'Yaris' },
                },
              },
            },
            {
              id: 'demo-bid-2',
              amount: 7600000,
              placed_at: new Date(Date.now() - 3600000 * 4).toISOString(),
              isWinning: false,
              auction: {
                id: 'demo-auc-2',
                current_highest_bid: 7800000,
                status: 'active',
                ends_at: new Date(Date.now() + 86400000).toISOString(),
                listing: {
                  year: 2022,
                  variant: 'RS Turbo',
                  city: 'Islamabad',
                  slug: 'honda-civic-rs-turbo-2022',
                  makes: { name: 'Honda' },
                  models: { name: 'Civic' },
                },
              },
            },
          ]);
        }
      } catch (err) {
        console.error('Fetch bids error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchBids();
  }, [user]);

  const activeBids = bids.filter((b) => b.auction?.status === 'active');
  const wonBids = bids.filter(
    (b) => b.auction?.status === 'closed' && b.auction?.winner_bid_id === b.id
  );

  return (
    <div className="space-y-8 max-w-6xl mx-auto text-slate-900">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-slate-200 gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Buyer Dashboard & Live Bids
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Real-time status of all auctions you are currently participating in
          </p>
        </div>

        <Link
          href="/auctions"
          className="btn-3d inline-flex items-center gap-1.5 !px-4 !py-2.5 !font-bold !text-xs self-start sm:self-auto"
        >
          <span>Explore More Auctions</span>
          <ChevronRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="slab p-6 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              Active Bids
            </p>
            <p className="text-3xl font-black text-orange-600 mt-1">
              {activeBids.length}
            </p>
            <p className="text-[10px] text-slate-400 mt-1">Ongoing auctions</p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-orange-50 text-orange-500 flex items-center justify-center">
            <Flame className="w-6 h-6 stroke-[2.2]" />
          </div>
        </div>

        <div className="slab p-6 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              Auctions Won
            </p>
            <p className="text-3xl font-black text-emerald-600 mt-1">
              {wonBids.length}
            </p>
            <p className="text-[10px] text-slate-400 mt-1">Vehicles won</p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <Trophy className="w-6 h-6 stroke-[2.2]" />
          </div>
        </div>

        <div className="slab p-6 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              Total Participated
            </p>
            <p className="text-3xl font-black text-blue-600 mt-1">
              {bids.length}
            </p>
            <p className="text-[10px] text-slate-400 mt-1">All time</p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <Gavel className="w-6 h-6 stroke-[2.2]" />
          </div>
        </div>
      </div>

      {/* Active Auctions Section */}
      <div className="slab p-6 sm:p-8 space-y-6">
        <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
          <h2 className="text-base font-black text-slate-900 tracking-tight">
            Active Auction Bids
          </h2>
          <span className="text-xs font-bold text-orange-600 bg-orange-50 px-2.5 py-1 rounded-full">
            Realtime Bid Track
          </span>
        </div>

        {loading ? (
          <div className="py-12 text-center text-xs font-bold text-slate-400">Loading bids...</div>
        ) : activeBids.length === 0 ? (
          <div className="py-12 text-center text-slate-500 space-y-2">
            <p className="text-sm font-bold">You have no active bids at the moment.</p>
            <p className="text-xs text-slate-400">Browse live certified auctions and place your first bid.</p>
            <Link
              href="/auctions"
              className="btn-3d inline-flex items-center gap-1.5 !px-4 !py-2 mt-2 !text-xs !font-bold"
            >
              <span>Browse Live Auctions</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {activeBids.map((b) => {
              const listing = b.auction?.listing;
              const title = `${listing?.year || ''} ${listing?.makes?.name || ''} ${listing?.models?.name || ''} ${listing?.variant || ''}`.trim();
              const isWinning = b.isWinning;

              return (
                <div
                  key={b.id}
                  className={`p-5 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                    isWinning
                      ? 'bg-emerald-50/40 border-emerald-200'
                      : 'bg-rose-50/30 border-rose-200'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-slate-900 text-base">{title}</h3>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${
                          isWinning
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-100 text-rose-800 animate-pulse'
                        }`}
                      >
                        {isWinning ? 'Winning' : 'Outbid'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Registration: {listing?.city} • Last Bid: {new Date(b.placed_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>

                    <div className="flex items-center gap-4 mt-3 text-xs">
                      <div>
                        <span className="text-slate-400 block text-[10px] font-bold uppercase">Your Bid</span>
                        <span className="font-extrabold text-slate-900">
                          PKR {Number(b.amount).toLocaleString()}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[10px] font-bold uppercase">Current Price</span>
                        <span className="font-extrabold text-orange-600">
                          PKR {Number(b.auction?.current_highest_bid || b.amount).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-start sm:self-auto">
                    <Link
                      href={`/auctions/${listing?.slug}`}
                      className={`px-4 py-2.5 rounded-xl text-xs font-bold transition shadow-sm flex items-center gap-1.5 ${
                        isWinning
                          ? 'bg-slate-900 hover:bg-slate-800 text-white'
                          : 'bg-orange-600 hover:bg-orange-700 text-white shadow-orange-500/20'
                      }`}
                    >
                      <span>{isWinning ? 'View Auction Room' : 'Reclaim Top Spot →'}</span>
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
}

