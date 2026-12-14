'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getSupabaseClient } from '@/lib/supabase';
import { usePagination, Pagination } from '@/components/ui/Pagination';
import { Select } from '@/components/ui/Select';
import { 
  ClipboardCheck, 
  Calendar, 
  Clock, 
  ChevronRight, 
  Search, 
  Filter, 
  ShieldCheck,
  Car
} from 'lucide-react';

export default function AdminInspectionsPage() {
  const [inspections, setInspections] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [search, setSearch] = useState<string>('');

  useEffect(() => {
    const fetchInspections = async () => {
      try {
        const supabase = getSupabaseClient();
        const { data, error } = await supabase
          .from('inspections')
          .select(`
            *,
            listings (
              id,
              year,
              variant,
              city,
              demand_price,
              makes ( name ),
              models ( name )
            )
          `)
          .order('booked_at', { ascending: false });

        if (!error && data) {
          setInspections(data);
        } else {
          // Demo fallback
          setInspections([
            {
              id: 'insp-1',
              status: 'scheduled',
              scheduled_at: new Date(Date.now() + 86400000).toISOString(),
              booked_at: new Date().toISOString(),
              listings: {
                id: 'list-1',
                year: 2023,
                variant: '1.5 CVT',
                city: 'Lahore',
                demand_price: 4350000,
                makes: { name: 'Toyota' },
                models: { name: 'Yaris' },
              },
            },
            {
              id: 'insp-2',
              status: 'completed',
              scheduled_at: new Date(Date.now() - 86400000).toISOString(),
              booked_at: new Date(Date.now() - 86400000 * 2).toISOString(),
              overall_score: 9.4,
              listings: {
                id: 'list-2',
                year: 2022,
                variant: 'RS Turbo',
                city: 'Islamabad',
                demand_price: 7800000,
                makes: { name: 'Honda' },
                models: { name: 'Civic' },
              },
            },
          ]);
        }
      } catch (err) {
        console.error('Fetch inspections error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchInspections();
  }, []);

  const filtered = inspections.filter((item) => {
    const listing = item.listings;
    const text = `${listing?.makes?.name || ''} ${listing?.models?.name || ''} ${listing?.city || ''}`.toLowerCase();
    const matchSearch = !search || text.includes(search.toLowerCase());
    const matchStatus = filterStatus === 'all' || item.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const pg = usePagination(filtered, 10, `${search}|${filterStatus}`);

  return (
    <div className="space-y-6 text-slate-900">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Autofy Inspection Queue
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Review vehicles booked for 200-point inspection and approve them for live bidding
          </p>
        </div>

        {/* Search & Status Filters */}
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search make or city..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="slab pl-9 pr-3 py-2 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>

          <Select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="slab px-3 py-2 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-orange-500"
          >
            <option value="all">All Statuses</option>
            <option value="scheduled">Scheduled</option>
            <option value="pending">Pending</option>
            <option value="completed">Completed</option>
          </Select>
        </div>
      </div>

      {/* Table Container */}
      <div className="slab overflow-hidden">
        {loading ? (
          <div className="py-20 text-center">
            <div className="w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-xs font-bold text-slate-400">Loading inspection queue...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center">
            <ClipboardCheck className="w-12 h-12 text-[#b8ccc9] mx-auto mb-2" />
            <p className="text-sm font-bold text-slate-700">No inspections found</p>
            <p className="text-xs text-slate-400">All scheduled inspections are up to date.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-400 font-extrabold uppercase tracking-wider text-[10px]">
                  <th className="px-6 py-4">Vehicle Details</th>
                  <th className="px-6 py-4">City</th>
                  <th className="px-6 py-4">Scheduled Date</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pg.pageItems.map((item) => {
                  const listing = item.listings;
                  const isScheduled = item.status === 'scheduled';
                  const isCompleted = item.status === 'completed';

                  return (
                    <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-6 py-4">
                        <div className="font-black text-slate-900 text-sm">
                          {listing?.year} {listing?.makes?.name} {listing?.models?.name}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          {listing?.variant || 'Standard'} • PKR {Number(listing?.demand_price || 0).toLocaleString()}
                        </div>
                      </td>

                      <td className="px-6 py-4 font-semibold text-slate-700">
                        {listing?.city || 'Lahore'}
                      </td>

                      <td className="px-6 py-4">
                        {item.scheduled_at ? (
                          <div>
                            <div className="font-bold text-slate-800">
                              {new Date(item.scheduled_at).toLocaleDateString()}
                            </div>
                            <div className="text-[10px] text-slate-400">
                              {new Date(item.scheduled_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </div>
                          </div>
                        ) : (
                          <span className="text-slate-400">Pending Date</span>
                        )}
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wide ${
                            isCompleted
                              ? 'bg-emerald-100 text-emerald-700'
                              : isScheduled
                              ? 'bg-orange-100 text-orange-700'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {item.status}
                        </span>
                      </td>

                      <td className="px-6 py-4 text-right">
                        <Link
                          href={`/admin/inspections/${item.id}`}
                          className="btn-3d inline-flex items-center gap-1 !px-3 !py-1.5 !font-bold !text-xs"
                        >
                          <span>{isCompleted ? 'View Report' : 'Review & Publish'}</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <Pagination page={pg.page} totalPages={pg.totalPages} total={pg.total} from={pg.from} to={pg.to} onChange={pg.setPage} label="inspections" />
    </div>
  );
}
