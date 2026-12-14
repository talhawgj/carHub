'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/authContext';
import { getSupabaseClient } from '@/lib/supabase';
import { Clock, CheckCircle, AlertCircle, Calendar, Car } from 'lucide-react';
import { usePagination, Pagination } from '@/components/ui/Pagination';

interface InspectionRow {
  id: string;
  car: string;
  scheduledAt: string | null;
  status: string;
  score: number | null;
  reference: string;
}

const statusConfig = {
  scheduled: { label: 'Scheduled', icon: Calendar, color: 'text-blue-600 bg-blue-50 border-blue-200' },
  completed: { label: 'Completed', icon: CheckCircle, color: 'text-green-600 bg-green-50 border-green-200' },
  cancelled: { label: 'Cancelled', icon: AlertCircle, color: 'text-red-600 bg-red-50 border-red-200' },
  pending: { label: 'Pending', icon: Clock, color: 'text-yellow-600 bg-yellow-50 border-yellow-200' },
  in_progress: { label: 'In Progress', icon: Clock, color: 'text-yellow-600 bg-yellow-50 border-yellow-200' },
};

function ScoreBadge({ score }: { score: number }) {
  const pct = Math.round(score * 10);
  const color = pct >= 85 ? 'text-green-700 bg-green-100' : pct >= 70 ? 'text-yellow-700 bg-yellow-100' : 'text-red-700 bg-red-100';
  return (
    <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-semibold ${color}`}>
      <span>{score}/10</span>
    </div>
  );
}

export default function DashboardInspectionsPage() {
  const { user } = useAuth();
  const [filter, setFilter] = useState<'all' | 'scheduled' | 'completed'>('all');

  const [inspections, setInspections] = useState<InspectionRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    (async () => {
      try {
        const { data, error } = await getSupabaseClient()
          .from('inspections')
          .select('id, status, scheduled_at, overall_score, listings!inner ( seller_id, year, makes ( name ), models ( name ) )')
          .eq('listings.seller_id', user.id)
          .order('created_at', { ascending: false });
        if (error) throw error;
        setInspections(
          (data ?? []).map((i: any) => ({
            id: i.id,
            car: `${i.listings?.year ?? ''} ${i.listings?.makes?.name ?? ''} ${i.listings?.models?.name ?? ''}`.trim() || 'Vehicle',
            scheduledAt: i.scheduled_at,
            status: i.status,
            score: i.overall_score != null ? Number(i.overall_score) : null,
            reference: String(i.id).slice(0, 8).toUpperCase(),
          }))
        );
      } catch (err) {
        console.error('Fetch inspections error:', err);
      } finally {
        setLoading(false);
      }
    })();
  }, [user]);

  const filtered = filter === 'all' ? inspections : inspections.filter(i => i.status === filter);

  const pg = usePagination(filtered, 10, filter);

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[#f0f5f0]">My Inspections</h1>
        <p className="text-gray-500 mt-1">Track your Autofy 200-point inspection history</p>
      </div>

      {/* What is Autofy banner */}
      <div className="bg-gradient-to-r from-[var(--surface-2)] to-[var(--surface-raised)] rounded-2xl p-6 mb-8 text-white">
        <div className="flex flex-col md:flex-row md:items-center gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-[color:var(--mint)] font-bold text-lg">Autofy</span>
              <span className="text-xs px-2 py-0.5 bg-white/20 rounded-full">200-point Inspection</span>
            </div>
            <p className="text-white/80 text-sm">
              Every CarMandi vehicle is thoroughly inspected across 200 checkpoints by certified technicians.
              A certified inspection increases buyer trust and can increase sale price by up to 20%.
            </p>
          </div>
          <a
            href="/car-inspection"
            className="flex-shrink-0 px-5 py-2.5 bg-[var(--mint)] text-white rounded-xl font-semibold text-sm hover:bg-[var(--mint-dark)] transition-colors text-center"
          >
            Book Inspection
          </a>
        </div>
      </div>

      {/* Filter */}
      <div className="flex gap-1 border-b border-gray-200 mb-6">
        {(['all', 'scheduled', 'completed'] as const).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2.5 text-sm font-medium capitalize border-b-2 transition-colors ${
              filter === f ? 'border-[color:var(--mint)] text-[color:var(--mint)]' : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Inspection Cards */}
      <div id={pg.anchorId} className="space-y-4 scroll-mt-4">
        {!loading && filtered.length === 0 && (
          <div className="text-center py-16 text-gray-400">
            <Clock className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>No inspections found</p>
          </div>
        )}
        {pg.pageItems.map(insp => {
          const cfg = statusConfig[insp.status as keyof typeof statusConfig] ?? statusConfig.pending;
          const Icon = cfg.icon;
          return (
            <div key={insp.id} className="slab border-gray-200 p-5">
              <div className="flex flex-col md:flex-row md:items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-[var(--surface-2)]/5 flex items-center justify-center flex-shrink-0">
                  <Car className="w-6 h-6 text-[#f0f5f0]" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-start justify-between gap-2 mb-3">
                    <div>
                      <h3 className="font-semibold text-gray-900">{insp.car}</h3>
                      <p className="text-xs text-gray-400">Ref: {insp.reference}</p>
                    </div>
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-medium rounded-full border ${cfg.color}`}>
                      <Icon className="w-3.5 h-3.5" />
                      {cfg.label}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
                    {insp.scheduledAt && (
                      <div className="flex items-center gap-2 text-gray-600">
                        <Calendar className="w-4 h-4 text-gray-400" />
                        <span>{new Date(insp.scheduledAt).toLocaleString('en-PK', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' })}</span>
                      </div>
                    )}
                    {insp.score != null && (
                      <div className="flex items-center gap-2">
                        <span className="text-gray-500 text-xs">Score:</span>
                        <ScoreBadge score={insp.score} />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <Pagination page={pg.page} totalPages={pg.totalPages} total={pg.total} from={pg.from} to={pg.to} onChange={pg.setPage} label="inspections" />
    </div>
  );
}

