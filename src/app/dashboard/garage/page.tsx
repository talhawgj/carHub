'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getSupabaseClient } from '@/lib/supabase';
import { useAuth } from '@/lib/authContext';
import { 
  Car, 
  PlusCircle, 
  Filter, 
  Search, 
  Clock, 
  Flame, 
  ShieldCheck, 
  CheckCircle2, 
  ChevronRight,
  RotateCcw
} from 'lucide-react';

export default function MyGaragePage() {
  const { user } = useAuth();
  const [listings, setListings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    const fetchGarage = async () => {
      if (!user) return;
      try {
        const supabase = getSupabaseClient();
        const { data, error } = await supabase
          .from('listings')
          .select(`
            *,
            makes ( name ),
            models ( name ),
            auctions (
              id,
              current_highest_bid,
              bid_count,
              ends_at,
              status
            )
          `)
          .eq('seller_id', user.id)
          .order('created_at', { ascending: false });

        if (!error && data) {
          setListings(data);
        } else {
          // Demo fallback
          setListings([
            {
              id: 'demo-list-1',
              year: 2023,
              variant: '1.5 CVT',
              city: 'Lahore',
              demand_price: 4350000,
              reserve_price: 4200000,
              status: 'active',
              slug: 'toyota-yaris-ativ-x-2023',
              makes: { name: 'Toyota' },
              models: { name: 'Yaris' },
              auctions: [{ current_highest_bid: 4350000, bid_count: 19 }],
            },
            {
              id: 'demo-list-2',
              year: 2022,
              variant: 'RS Turbo',
              city: 'Islamabad',
              demand_price: 7800000,
              reserve_price: 7500000,
              status: 'pending_inspection',
              slug: 'honda-civic-rs-turbo-2022',
              makes: { name: 'Honda' },
              models: { name: 'Civic' },
            },
          ]);
        }
      } catch (err) {
        console.error('Fetch garage error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchGarage();
  }, [user]);

  const filtered = listings.filter((item) => {
    const title = `${item.year} ${item.makes?.name || ''} ${item.models?.name || ''} ${item.variant || ''}`.toLowerCase();
    const matchSearch = !search || title.includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || item.status === statusFilter;
    return matchSearch && matchStatus;
  });

  return (
    <div className="space-y-6 max-w-6xl mx-auto text-slate-900">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-slate-200 gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            My Garage & Listings
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Track auction status, view certified inspection reports, and manage your cars
          </p>
        </div>

        <Link
          href="/sell-your-car"
          className="btn-3d btn-3d-orange inline-flex items-center gap-2 !px-5 !py-2.5 !font-black !text-xs self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4" />
          <span>List New Car</span>
        </Link>
      </div>

      {/* Filter and Search Bar */}
      <div className="slab p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search garage..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="form-input w-full !pl-10 !pr-3 !py-2 !text-xs !font-medium"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto">
          {[
            { id: 'all', label: 'All Cars' },
            { id: 'active', label: 'Live Auction' },
            { id: 'pending_inspection', label: 'Inspection' },
            { id: 'draft', label: 'Drafts' },
            { id: 'sold', label: 'Sold' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                statusFilter === tab.id
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Listings List */}
      <div className="space-y-4">
        {loading ? (
          <div className="py-20 text-center">
            <div className="w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-xs font-bold text-slate-400">Loading your garage...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="slab py-16 text-center p-8">
            <Car className="w-12 h-12 text-slate-300 mx-auto mb-2" />
            <h3 className="text-sm font-bold text-slate-800">No vehicles match criteria</h3>
            <p className="text-xs text-slate-400 mt-1 mb-4">
              Add a car to your garage to start receiving bids.
            </p>
            <Link
              href="/sell-your-car"
              className="btn-3d inline-flex items-center gap-1.5 !px-4 !py-2 !text-xs !font-bold"
            >
              <PlusCircle className="w-4 h-4" />
              <span>List a Car</span>
            </Link>
          </div>
        ) : (
          filtered.map((item) => {
            const makeName = item.makes?.name || '';
            const modelName = item.models?.name || '';
            const title = `${item.year} ${makeName} ${modelName} ${item.variant || ''}`.trim();
            const auction = item.auctions?.[0];

            let statusBadge = 'bg-slate-100 text-slate-600';
            if (item.status === 'active') statusBadge = 'bg-emerald-100 text-emerald-700';
            if (item.status === 'pending_inspection') statusBadge = 'bg-orange-100 text-orange-700';
            if (item.status === 'sold') statusBadge = 'bg-blue-100 text-blue-700';

            return (
              <div
                key={item.id}
                className="slab p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400 font-bold overflow-hidden flex-shrink-0">
                    {item.images?.[0] ? (
                      <img src={item.images[0]} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <Car className="w-8 h-8 text-slate-400" />
                    )}
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-slate-900">{title}</h3>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${statusBadge}`}>
                        {item.status.replace('_', ' ')}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      City: {item.city} • Asking: PKR {Number(item.demand_price).toLocaleString()}
                      {item.reserve_price && (
                        <span className="text-orange-600 font-bold ml-2">
                          (Reserve: PKR {Number(item.reserve_price).toLocaleString()})
                        </span>
                      )}
                    </p>
                    {auction && (
                      <div className="text-[11px] font-bold text-emerald-700 mt-1 flex items-center gap-2">
                        <span>🔥 Current Highest Bid: PKR {Number(auction.current_highest_bid || 0).toLocaleString()}</span>
                        <span>({auction.bid_count || 0} bids)</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 self-start sm:self-auto">
                  {item.status === 'draft' && (
                    <Link
                      href={`/car-inspection/book/${item.id}`}
                      className="btn-3d btn-3d-orange !px-4 !py-2 !text-xs !font-bold"
                    >
                      Book Inspection →
                    </Link>
                  )}
                  {item.status === 'active' && (
                    <Link
                      href={`/auctions/${item.slug}`}
                      className="btn-3d !px-4 !py-2 !text-xs !font-bold"
                    >
                      View Live Auction →
                    </Link>
                  )}
                  {item.status === 'pending_inspection' && (
                    <span className="text-xs font-bold text-orange-600 bg-orange-50 px-3 py-1.5 rounded-xl border border-orange-200">
                      Inspection In Progress
                    </span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

    </div>
  );
}

