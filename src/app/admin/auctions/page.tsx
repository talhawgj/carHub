'use client';

import { useState, useEffect } from 'react';
import { getSupabaseClient } from '@/lib/supabase';
import { Gavel, Clock, CheckCircle, XCircle, TrendingUp, Eye, Search } from 'lucide-react';
import { usePagination, Pagination } from '@/components/ui/Pagination';

interface AuctionRow {
  id: string;
  slug: string;
  title: string;
  seller: string;
  currentBid: number;
  bids: number;
  endsAt: Date;
  status: 'live' | 'ended';
}

export default function AdminAuctionsPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'live' | 'ended'>('all');

  const [auctions, setAuctions] = useState<AuctionRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const { data, error } = await getSupabaseClient()
          .from('auctions')
          .select('id, status, ends_at, current_highest_bid, bid_count, listings!inner ( slug, seller_id, year, makes ( name ), models ( name ) )')
          .order('ends_at', { ascending: false });
        if (error) throw error;
        setAuctions(
          (data ?? []).map((a: any) => ({
            id: a.id,
            slug: a.listings?.slug || a.id,
            title: `${a.listings?.year ?? ''} ${a.listings?.makes?.name ?? ''} ${a.listings?.models?.name ?? ''}`.trim() || 'Vehicle',
            seller: a.listings?.seller_id ? `Seller …${String(a.listings.seller_id).slice(-4)}` : '—',
            currentBid: Number(a.current_highest_bid) || 0,
            bids: a.bid_count || 0,
            endsAt: new Date(a.ends_at),
            status: a.status === 'active' || a.status === 'closing' ? 'live' : 'ended',
          }))
        );
      } catch (err) {
        console.error('Fetch auctions error:', err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const filtered = auctions.filter(a => {
    const matchSearch = a.title.toLowerCase().includes(search.toLowerCase()) || a.seller.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || a.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const liveCount = auctions.filter(a => a.status === 'live').length;
  const totalBids = auctions.reduce((s, a) => s + a.bids, 0);
  const totalVolume = auctions.filter(a => a.status === 'ended').reduce((s, a) => s + a.currentBid, 0);

  const pg = usePagination(filtered, 10, `${search}|${statusFilter}`);

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[#f0f5f0]">Auction Management</h1>
        <p className="text-gray-500 mt-1">Monitor live auctions, bid activity, and close expired auctions</p>
      </div>

      {/* KPI */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        {[
          { label: 'Live Auctions', value: liveCount, icon: Gavel, color: 'bg-orange-100 text-orange-600' },
          { label: 'Total Bids Today', value: totalBids, icon: TrendingUp, color: 'bg-blue-100 text-blue-600' },
          { label: 'Volume (Ended)', value: `PKR ${(totalVolume / 1_000_000).toFixed(1)}M`, icon: CheckCircle, color: 'bg-green-100 text-green-600' },
        ].map(kpi => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="slab border-gray-200 p-5 flex items-center gap-4">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${kpi.color}`}>
                <Icon className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm text-gray-500">{kpi.label}</p>
                <p className="text-2xl font-bold text-gray-900">{kpi.value}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search by vehicle or seller..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[color:var(--mint)]"
          />
        </div>
        <div className="flex gap-1 border border-gray-200 rounded-lg p-1 bg-gray-50">
          {(['all', 'live', 'ended'] as const).map(s => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-4 py-1.5 text-sm font-medium capitalize rounded-md transition-colors ${
                statusFilter === s ? 'bg-white text-[#f0f5f0] shadow-sm' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Auction Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-x-auto">
        <table className="w-full text-sm min-w-[640px]">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="text-left px-5 py-3 font-semibold text-gray-600">Vehicle</th>
              <th className="text-left px-5 py-3 font-semibold text-gray-600 hidden md:table-cell">Seller</th>
              <th className="text-right px-5 py-3 font-semibold text-gray-600">Current Bid</th>
              <th className="text-center px-5 py-3 font-semibold text-gray-600 hidden md:table-cell">Bids</th>
              <th className="text-left px-5 py-3 font-semibold text-gray-600 hidden lg:table-cell">Ends</th>
              <th className="text-center px-5 py-3 font-semibold text-gray-600">Status</th>
              <th className="text-center px-5 py-3 font-semibold text-gray-600">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {pg.pageItems.map(auction => (
              <tr key={auction.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-5 py-4">
                  <p className="font-medium text-gray-900">{auction.title}</p>
                </td>
                <td className="px-5 py-4 hidden md:table-cell text-gray-600">{auction.seller}</td>
                <td className="px-5 py-4 text-right font-semibold text-gray-900">
                  PKR {auction.currentBid.toLocaleString()}
                </td>
                <td className="px-5 py-4 text-center hidden md:table-cell text-gray-600">{auction.bids}</td>
                <td className="px-5 py-4 hidden lg:table-cell text-gray-600">
                  {auction.status === 'live' ? (
                    <span className="flex items-center gap-1.5 text-orange-600">
                      <Clock className="w-3.5 h-3.5" />
                      {Math.max(0, Math.floor((auction.endsAt.getTime() - Date.now()) / 3600000))}h left
                    </span>
                  ) : (
                    <span className="text-gray-400">Ended</span>
                  )}
                </td>
                <td className="px-5 py-4 text-center">
                  {auction.status === 'live' ? (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-full bg-green-50 text-green-700 border border-green-200">
                      <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                      Live
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-full bg-gray-100 text-gray-600">
                      <XCircle className="w-3 h-3" />
                      Ended
                    </span>
                  )}
                </td>
                <td className="px-5 py-4 text-center">
                  <a
                    href={`/auctions/${auction.slug}`}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-[#f0f5f0] border border-[color:var(--surface-2)]/30 rounded-lg hover:bg-[var(--surface-2)] hover:text-white transition-colors"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    View
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!loading && filtered.length === 0 && (
          <div className="text-center py-12 text-gray-400">
            <Gavel className="w-10 h-10 mx-auto mb-2 opacity-30" />
            <p>No auctions found</p>
          </div>
        )}
      </div>
      <Pagination page={pg.page} totalPages={pg.totalPages} total={pg.total} from={pg.from} to={pg.to} onChange={pg.setPage} label="auctions" />
    </div>
  );
}

