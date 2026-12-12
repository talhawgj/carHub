'use client';

import { useState } from 'react';
import { MessageSquare, Search, Eye, CheckCircle, Clock, Car, Phone, Mail, MoreVertical } from 'lucide-react';

interface Inquiry {
  id: string;
  car: string;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  message: string;
  date: string;
  status: 'new' | 'contacted' | 'closed';
}

const DEMO_INQUIRIES: Inquiry[] = [
  { id: 'i1', car: '2021 Toyota Yaris 1.3 CVT', buyerName: 'Usman Raza', buyerEmail: 'usman@gmail.com', buyerPhone: '+92 300 111 2233', message: 'Is this car still available? I would like to arrange a viewing this weekend.', date: '2024-10-25', status: 'new' },
  { id: 'i2', car: '2020 Honda Civic 1.5T', buyerName: 'Amina Tariq', buyerEmail: 'amina@yahoo.com', buyerPhone: '+92 321 445 6677', message: "What's the final price? Can you do PKR 3.1M?", date: '2024-10-24', status: 'contacted' },
  { id: 'i3', car: '2022 Hyundai Tucson AWD', buyerName: 'Faisal Iqbal', buyerEmail: 'faisal@hotmail.com', buyerPhone: '+92 333 887 9900', message: 'Does this have the factory warranty remaining? Looking for a family car.', date: '2024-10-23', status: 'closed' },
  { id: 'i4', car: '2019 Suzuki Swift VXL', buyerName: 'Hira Baig', buyerEmail: 'hira@email.pk', buyerPhone: '+92 345 223 4455', message: 'Can you share the Autofy inspection report PDF?', date: '2024-10-22', status: 'new' },
];

const statusConfig = {
  new: { label: 'New', color: 'text-blue-700 bg-blue-50 border-blue-200', icon: MessageSquare },
  contacted: { label: 'Contacted', color: 'text-yellow-700 bg-yellow-50 border-yellow-200', icon: Clock },
  closed: { label: 'Closed', color: 'text-green-700 bg-green-50 border-green-200', icon: CheckCircle },
};

export default function AdminInquiriesPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | Inquiry['status']>('all');
  const [expanded, setExpanded] = useState<string | null>(null);

  const filtered = DEMO_INQUIRIES.filter(i => {
    const matchSearch = i.buyerName.toLowerCase().includes(search.toLowerCase()) || i.car.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || i.status === statusFilter;
    return matchSearch && matchStatus;
  });

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[#f0f5f0]">Contact Inquiries</h1>
        <p className="text-gray-500 mt-1">Manage buyer inquiries and follow-ups</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        {(['new', 'contacted', 'closed'] as const).map(s => {
          const cfg = statusConfig[s];
          const count = DEMO_INQUIRIES.filter(i => i.status === s).length;
          const Icon = cfg.icon;
          return (
            <div key={s} className="slab border-gray-200 p-5 flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center border ${cfg.color}`}>
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-gray-500 capitalize">{cfg.label}</p>
                <p className="text-2xl font-bold text-gray-900">{count}</p>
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
            placeholder="Search by buyer or vehicle..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#86e0bc]"
          />
        </div>
        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value as typeof statusFilter)}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#86e0bc]"
        >
          <option value="all">All Status</option>
          <option value="new">New</option>
          <option value="contacted">Contacted</option>
          <option value="closed">Closed</option>
        </select>
      </div>

      {/* Inquiries */}
      <div className="space-y-3">
        {filtered.length === 0 && (
          <div className="text-center py-16 text-gray-400">
            <MessageSquare className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>No inquiries found</p>
          </div>
        )}
        {filtered.map(inquiry => {
          const cfg = statusConfig[inquiry.status];
          const Icon = cfg.icon;
          const isExpanded = expanded === inquiry.id;
          return (
            <div key={inquiry.id} className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              <div
                className="p-5 flex flex-col md:flex-row md:items-center gap-4 cursor-pointer hover:bg-gray-50 transition-colors"
                onClick={() => setExpanded(isExpanded ? null : inquiry.id)}
              >
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-start justify-between gap-2 mb-2">
                    <div>
                      <p className="font-semibold text-gray-900">{inquiry.buyerName}</p>
                      <div className="flex items-center gap-1.5 text-xs text-gray-500 mt-0.5">
                        <Car className="w-3 h-3" />
                        {inquiry.car}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-full border ${cfg.color}`}>
                        <Icon className="w-3 h-3" />
                        {cfg.label}
                      </span>
                      <span className="text-xs text-gray-400">
                        {new Date(inquiry.date).toLocaleDateString('en-PK', { day: 'numeric', month: 'short' })}
                      </span>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 line-clamp-1">{inquiry.message}</p>
                </div>
                <Eye className={`w-4 h-4 flex-shrink-0 transition-colors ${isExpanded ? 'text-[#86e0bc]' : 'text-[#b8ccc9]'}`} />
              </div>

              {isExpanded && (
                <div className="px-5 pb-5 border-t border-gray-100 pt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs font-semibold text-gray-500 mb-2 uppercase tracking-wide">Message</p>
                    <p className="text-sm text-gray-700 bg-gray-50 rounded-lg p-3">{inquiry.message}</p>
                  </div>
                  <div className="space-y-3">
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Contact</p>
                    <div className="flex items-center gap-2 text-sm text-gray-700">
                      <Mail className="w-4 h-4 text-gray-400" />
                      <a href={`mailto:${inquiry.buyerEmail}`} className="hover:text-[#86e0bc] hover:underline">{inquiry.buyerEmail}</a>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-700">
                      <Phone className="w-4 h-4 text-gray-400" />
                      <a href={`tel:${inquiry.buyerPhone}`} className="hover:text-[#86e0bc] hover:underline">{inquiry.buyerPhone}</a>
                    </div>
                    <div className="flex gap-2 pt-2">
                      {inquiry.status !== 'contacted' && (
                        <button className="px-3 py-1.5 text-xs font-medium bg-yellow-50 text-yellow-700 border border-yellow-200 rounded-lg hover:bg-yellow-100 transition-colors">
                          Mark Contacted
                        </button>
                      )}
                      {inquiry.status !== 'closed' && (
                        <button className="px-3 py-1.5 text-xs font-medium bg-green-50 text-green-700 border border-green-200 rounded-lg hover:bg-green-100 transition-colors">
                          Close Inquiry
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

