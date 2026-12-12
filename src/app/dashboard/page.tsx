'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getSupabaseClient } from '@/lib/supabase';
import { useAuth } from '@/lib/authContext';
import { 
  Car, 
  Gavel, 
  Flame, 
  Clock, 
  ShieldCheck, 
  PlusCircle, 
  ArrowRight, 
  Sparkles,
  ChevronRight,
  TrendingUp,
  AlertCircle
} from 'lucide-react';

export default function UserDashboardOverview() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalListings: 0,
    activeAuctions: 0,
    pendingInspections: 0,
    activeBids: 0,
  });
  const [recentListings, setRecentListings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUserData = async () => {
      if (!user) return;
      try {
        const supabase = getSupabaseClient();

        // 1. Fetch user listings
        const { data: listingsData } = await supabase
          .from('listings')
          .select(`
            *,
            makes ( name ),
            models ( name )
          `)
          .eq('seller_id', user.id)
          .order('created_at', { ascending: false });

        const listings = listingsData || [];
        const activeCount = listings.filter((l: any) => l.status === 'active').length;
        const pendingCount = listings.filter((l: any) => l.status === 'pending_inspection').length;

        // 2. Fetch user's active bids
        const { count: bidsCount } = await supabase
          .from('bids')
          .select('*', { count: 'exact', head: true })
          .eq('bidder_id', user.id);

        setStats({
          totalListings: listings.length,
          activeAuctions: activeCount,
          pendingInspections: pendingCount,
          activeBids: bidsCount || 0,
        });

        setRecentListings(listings.slice(0, 3));
      } catch (err) {
        console.error('Fetch dashboard data error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, [user]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-96">
        <div className="animate-spin rounded-full h-10 w-10 border-4 border-orange-500 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-[1680px] mx-auto text-slate-900">
      
      {/* Welcome Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-7 border-b border-slate-200 gap-4">
        <div>
          <p className="dashboard-kicker mb-2">Your CarMandi workspace</p>
          <h1 className="text-3xl sm:text-4xl font-black text-[#10294d] tracking-tight">
            Good to see you, {user?.name?.split(' ')[0] || 'there'}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Manage your vehicles, live auctions, inspections, and buying activity from one place.
          </p>
        </div>

        <Link
          href="/sell-your-car"
          className="btn-3d btn-3d-orange inline-flex items-center gap-2 !px-5 !py-2.5 !font-black !text-xs self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4" />
          <span>List Another Vehicle</span>
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="dashboard-card p-6 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              Total Listed Cars
            </p>
            <p className="text-3xl font-black text-[#0f2547] mt-1">
              {stats.totalListings}
            </p>
            <p className="text-[10px] text-slate-400 mt-1">In your garage</p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-[#0f2547] flex items-center justify-center">
            <Car className="w-6 h-6 stroke-[2.2]" />
          </div>
        </div>

        <div className="dashboard-card p-6 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              Active Live Auctions
            </p>
            <p className="text-3xl font-black text-emerald-600 mt-1">
              {stats.activeAuctions}
            </p>
            <p className="text-[10px] text-slate-400 mt-1">Receiving live bids</p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <Flame className="w-6 h-6 stroke-[2.2]" />
          </div>
        </div>

        <div className="dashboard-card p-6 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              Pending Inspection
            </p>
            <p className="text-3xl font-black text-orange-500 mt-1">
              {stats.pendingInspections}
            </p>
            <p className="text-[10px] text-slate-400 mt-1">Autofy scheduled</p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-orange-50 text-orange-500 flex items-center justify-center">
            <Clock className="w-6 h-6 stroke-[2.2]" />
          </div>
        </div>

        <div className="dashboard-card p-6 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              Bids Participated
            </p>
            <p className="text-3xl font-black text-indigo-600 mt-1">
              {stats.activeBids}
            </p>
            <p className="text-[10px] text-slate-400 mt-1">Live & won bids</p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <Gavel className="w-6 h-6 stroke-[2.2]" />
          </div>
        </div>
      </div>

      {/* Quick Links & Garage Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Quick Navigation Cards */}
        <div className="space-y-4">
          <div className="dashboard-card p-6 space-y-3">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 pb-2 border-b border-slate-100">
              Quick Shortcuts
            </h3>

            <Link
              href="/dashboard/garage"
              className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 hover:bg-orange-50/50 border border-slate-200 hover:border-orange-500/50 transition group"
            >
              <div className="flex items-center gap-2.5">
                <Car className="w-4 h-4 text-orange-500" />
                <span className="text-xs font-bold text-slate-800">My Garage & Listings</span>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-orange-500 transition" />
            </Link>

            <Link
              href="/dashboard/bids"
              className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 hover:bg-orange-50/50 border border-slate-200 hover:border-orange-500/50 transition group"
            >
              <div className="flex items-center gap-2.5">
                <Gavel className="w-4 h-4 text-indigo-500" />
                <span className="text-xs font-bold text-slate-800">My Bids & Won Cars</span>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-500 transition" />
            </Link>

            <Link
              href="/auctions"
              className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 hover:bg-orange-50/50 border border-slate-200 hover:border-orange-500/50 transition group"
            >
              <div className="flex items-center gap-2.5">
                <Flame className="w-4 h-4 text-red-500" />
                <span className="text-xs font-bold text-slate-800">Browse Live Auctions</span>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-red-500 transition" />
            </Link>
          </div>
        </div>

        {/* Recent Vehicles in Garage */}
        <div className="lg:col-span-2">
          <div className="dashboard-card p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-xs font-black uppercase tracking-wider text-slate-400">
                Recent Garage Vehicles
              </h3>
              <Link
                href="/dashboard/garage"
                className="text-xs font-bold text-orange-600 hover:underline flex items-center gap-1"
              >
                <span>View Full Garage</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {recentListings.length === 0 ? (
              <div className="text-center py-10">
                <Car className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                <h4 className="text-sm font-bold text-slate-800">No vehicles listed yet</h4>
                <p className="text-xs text-slate-400 mt-0.5 mb-4">
                  Put your first car up for live auction on CarMandi.
                </p>
                <Link
                  href="/sell-your-car"
                  className="btn-3d inline-flex items-center gap-1.5 !px-4 !py-2 !text-xs !font-bold"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  <span>List a Car</span>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {recentListings.map((item) => {
                  const makeName = item.makes?.name || '';
                  const modelName = item.models?.name || '';
                  const title = `${item.year} ${makeName} ${modelName} ${item.variant || ''}`.trim();

                  let statusBadge = 'bg-slate-100 text-slate-600';
                  if (item.status === 'active') statusBadge = 'bg-emerald-100 text-emerald-700';
                  if (item.status === 'pending_inspection') statusBadge = 'bg-orange-100 text-orange-700';
                  if (item.status === 'sold') statusBadge = 'bg-blue-100 text-blue-700';

                  return (
                    <div
                      key={item.id}
                      className="well p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div>
                        <div className="font-bold text-slate-900 text-sm">{title}</div>
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          {item.city} • Demand: PKR {Number(item.demand_price).toLocaleString()}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 self-start sm:self-auto">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase ${statusBadge}`}>
                          {item.status.replace('_', ' ')}
                        </span>

                        {item.status === 'draft' && (
                          <Link
                            href={`/car-inspection/book/${item.id}`}
                            className="text-xs font-bold text-orange-600 hover:underline"
                          >
                            Book Inspection →
                          </Link>
                        )}
                        {item.status === 'active' && (
                          <Link
                            href={`/auctions/${item.slug}`}
                            className="text-xs font-bold text-blue-600 hover:underline"
                          >
                            Live Auction →
                          </Link>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
