'use client';

import { useState } from 'react';
import { useAuth } from '@/lib/authContext';
import { Clock, CheckCircle, AlertCircle, Calendar, Car, MapPin } from 'lucide-react';

const DEMO_INSPECTIONS = [
  {
    id: 'insp-1',
    car: '2019 Toyota Corolla 1.8L',
    date: '2024-10-28',
    time: '10:00 AM',
    location: 'Lahore Autofy Center, Gulberg',
    status: 'scheduled',
    score: null,
    reference: 'AUT-20241028-001',
  },
  {
    id: 'insp-2',
    car: '2021 Honda Civic 1.5T',
    date: '2024-10-15',
    time: '2:00 PM',
    location: 'Karachi Autofy Center, DHA',
    status: 'completed',
    score: 184,
    reference: 'AUT-20241015-037',
  },
  {
    id: 'insp-3',
    car: '2020 Suzuki Swift VXL',
    date: '2024-09-22',
    time: '11:30 AM',
    location: 'Lahore Autofy Center, Gulberg',
    status: 'completed',
    score: 171,
    reference: 'AUT-20240922-015',
  },
];

const statusConfig = {
  scheduled: { label: 'Scheduled', icon: Calendar, color: 'text-blue-600 bg-blue-50 border-blue-200' },
  completed: { label: 'Completed', icon: CheckCircle, color: 'text-green-600 bg-green-50 border-green-200' },
  cancelled: { label: 'Cancelled', icon: AlertCircle, color: 'text-red-600 bg-red-50 border-red-200' },
};

function ScoreBadge({ score }: { score: number }) {
  const pct = Math.round((score / 200) * 100);
  const color = pct >= 85 ? 'text-green-700 bg-green-100' : pct >= 70 ? 'text-yellow-700 bg-yellow-100' : 'text-red-700 bg-red-100';
  return (
    <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-semibold ${color}`}>
      <span>{score}/200</span>
      <span className="text-xs opacity-70">({pct}%)</span>
    </div>
  );
}

export default function DashboardInspectionsPage() {
  const { user } = useAuth();
  const [filter, setFilter] = useState<'all' | 'scheduled' | 'completed'>('all');

  const filtered = filter === 'all' ? DEMO_INSPECTIONS : DEMO_INSPECTIONS.filter(i => i.status === filter);

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[#0f2547]">My Inspections</h1>
        <p className="text-gray-500 mt-1">Track your Autofy 200-point inspection history</p>
      </div>

      {/* What is Autofy banner */}
      <div className="bg-gradient-to-r from-[#0f2547] to-[#1a3a6b] rounded-2xl p-6 mb-8 text-white">
        <div className="flex flex-col md:flex-row md:items-center gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-[#e8612c] font-bold text-lg">Autofy</span>
              <span className="text-xs px-2 py-0.5 bg-white/20 rounded-full">200-point Inspection</span>
            </div>
            <p className="text-white/80 text-sm">
              Every CarMandi vehicle is thoroughly inspected across 200 checkpoints by certified technicians.
              A certified inspection increases buyer trust and can increase sale price by up to 20%.
            </p>
          </div>
          <a
            href="/car-inspection"
            className="flex-shrink-0 px-5 py-2.5 bg-[#e8612c] text-white rounded-xl font-semibold text-sm hover:bg-[#d4521e] transition-colors text-center"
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
              filter === f ? 'border-[#e8612c] text-[#e8612c]' : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Inspection Cards */}
      <div className="space-y-4">
        {filtered.length === 0 && (
          <div className="text-center py-16 text-gray-400">
            <Clock className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>No inspections found</p>
          </div>
        )}
        {filtered.map(insp => {
          const cfg = statusConfig[insp.status as keyof typeof statusConfig];
          const Icon = cfg.icon;
          return (
            <div key={insp.id} className="slab border-gray-200 p-5">
              <div className="flex flex-col md:flex-row md:items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-[#0f2547]/5 flex items-center justify-center flex-shrink-0">
                  <Car className="w-6 h-6 text-[#0f2547]" />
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
                    <div className="flex items-center gap-2 text-gray-600">
                      <Calendar className="w-4 h-4 text-gray-400" />
                      <span>{new Date(insp.date).toLocaleDateString('en-PK', { day: 'numeric', month: 'short', year: 'numeric' })} · {insp.time}</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-600 col-span-2 md:col-span-1">
                      <MapPin className="w-4 h-4 text-gray-400 flex-shrink-0" />
                      <span className="truncate">{insp.location}</span>
                    </div>
                    {insp.score && (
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
    </div>
  );
}

