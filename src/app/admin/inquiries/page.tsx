'use client';

import { useState, useEffect } from 'react';
import { getSupabaseClient } from '@/lib/supabase';
import { MessageSquare, Search, Eye, CheckCircle, Car, Phone, Mail } from 'lucide-react';
import { usePagination, Pagination } from '@/components/ui/Pagination';
import { Select } from '@/components/ui/Select';

interface Inquiry {
  id: string;
  car: string;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  message: string;
  date: string;
  status: 'new' | 'read';
}

const statusConfig = {
  new: { label: 'New', color: 'text-blue-700 bg-blue-50 border-blue-200', icon: MessageSquare },
  read: { label: 'Read', color: 'text-green-700 bg-green-50 border-green-200', icon: CheckCircle },
};

export default function AdminInquiriesPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | Inquiry['status']>('all');
  const [expanded, setExpanded] = useState<string | null>(null);

  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const { data, error } = await getSupabaseClient()
          .from('contact_inquiries')
          .select('id, name, email, phone, subject, message, read, created_at, listings ( year, makes ( name ), models ( name ) )')
          .order('created_at', { ascending: false });
        if (error) throw error;
        setInquiries(
          (data ?? []).map((i: any) => ({
            id: i.id,
            car: i.listings
              ? `${i.listings.year ?? ''} ${i.listings.makes?.name ?? ''} ${i.listings.models?.name ?? ''}`.trim()
              : i.subject,
            buyerName: i.name,
            buyerEmail: i.email,
            buyerPhone: i.phone || '',
            message: i.message,
            date: i.created_at,
            status: i.read ? 'read' : 'new',
          }))
        );
      } catch (err) {
        console.error('Fetch inquiries error:', err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const filtered = inquiries.filter(i => {
    const matchSearch = i.buyerName.toLowerCase().includes(search.toLowerCase()) || i.car.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || i.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const pg = usePagination(filtered, 8, `${search}|${statusFilter}`);

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[#f0f5f0]">Contact Inquiries</h1>
        <p className="text-gray-500 mt-1">Manage buyer inquiries and follow-ups</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 mb-8">
        {(['new', 'read'] as const).map(s => {
          const cfg = statusConfig[s];
          const count = inquiries.filter(i => i.status === s).length;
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
            className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[color:var(--mint)]"
          />
        </div>
        <Select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value as typeof statusFilter)}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[color:var(--mint)]"
        >
          <option value="all">All Status</option>
          <option value="new">New</option>
          <option value="contacted">Contacted</option>
          <option value="closed">Closed</option>
        </Select>
      </div>

      {/* Inquiries */}
      <div className="space-y-3">
        {!loading && filtered.length === 0 && (
          <div className="text-center py-16 text-gray-400">
            <MessageSquare className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>No inquiries found</p>
          </div>
        )}
        {pg.pageItems.map(inquiry => {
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
                <Eye className={`w-4 h-4 flex-shrink-0 transition-colors ${isExpanded ? 'text-[color:var(--mint)]' : 'text-[#b8ccc9]'}`} />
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
                      <a href={`mailto:${inquiry.buyerEmail}`} className="hover:text-[color:var(--mint)] hover:underline">{inquiry.buyerEmail}</a>
                    </div>
                    {inquiry.buyerPhone && (
                      <div className="flex items-center gap-2 text-sm text-gray-700">
                        <Phone className="w-4 h-4 text-gray-400" />
                        <a href={`tel:${inquiry.buyerPhone}`} className="hover:text-[color:var(--mint)] hover:underline">{inquiry.buyerPhone}</a>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
      <Pagination page={pg.page} totalPages={pg.totalPages} total={pg.total} from={pg.from} to={pg.to} onChange={pg.setPage} label="inquiries" />
    </div>
  );
}

