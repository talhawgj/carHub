'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/authContext';
import { getSupabaseClient } from '@/lib/supabase';
import { CreditCard, CheckCircle, Clock, XCircle, Receipt, Download } from 'lucide-react';
import { usePagination, Pagination } from '@/components/ui/Pagination';

type PaymentStatus = 'completed' | 'pending' | 'failed';

interface PaymentRecord {
  id: string;
  type: string;
  amount: number;
  status: PaymentStatus;
  date: string;
  reference: string;
  car?: string;
}

const TYPE_LABELS: Record<string, string> = {
  inspection_fee: 'Autofy Inspection',
  success_fee: 'Success Fee',
  deposit: 'Auction Deposit',
};

const statusConfig = {
  completed: { label: 'Completed', icon: CheckCircle, color: 'text-green-600 bg-green-50 border-green-200' },
  pending: { label: 'Pending', icon: Clock, color: 'text-yellow-600 bg-yellow-50 border-yellow-200' },
  failed: { label: 'Failed', icon: XCircle, color: 'text-red-600 bg-red-50 border-red-200' },
};

export default function PaymentsPage() {
  const { user } = useAuth();
  const [filter, setFilter] = useState<'all' | PaymentStatus>('all');
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    (async () => {
      try {
        const { data, error } = await getSupabaseClient()
          .from('payments')
          .select('id, type, amount, status, gateway_ref, created_at, listings ( year, makes ( name ), models ( name ) )')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false });
        if (error) throw error;
        setPayments(
          (data ?? []).map((p: any) => ({
            id: p.id,
            type: TYPE_LABELS[p.type] || p.type,
            amount: Number(p.amount) || 0,
            status: p.status as PaymentStatus,
            date: p.created_at,
            reference: p.gateway_ref || String(p.id).slice(0, 8).toUpperCase(),
            car: p.listings
              ? `${p.listings.year ?? ''} ${p.listings.makes?.name ?? ''} ${p.listings.models?.name ?? ''}`.trim()
              : undefined,
          }))
        );
      } catch (err) {
        console.error('Fetch payments error:', err);
      } finally {
        setLoading(false);
      }
    })();
  }, [user]);

  const filtered = filter === 'all' ? payments : payments.filter(p => p.status === filter);

  const total = payments.filter(p => p.status === 'completed').reduce((s, p) => s + p.amount, 0);

  const pg = usePagination(filtered, 10, filter);

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[#f0f5f0]">Payment History</h1>
        <p className="text-gray-500 mt-1">Track all your transactions and invoices</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="slab border-gray-200 p-5">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-green-600" />
            </div>
            <span className="text-sm text-gray-500">Total Paid</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">PKR {total.toLocaleString()}</p>
        </div>
        <div className="slab border-gray-200 p-5">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-lg bg-yellow-100 flex items-center justify-center">
              <Clock className="w-5 h-5 text-yellow-600" />
            </div>
            <span className="text-sm text-gray-500">Pending</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">
            PKR {payments.filter(p => p.status === 'pending').reduce((s, p) => s + p.amount, 0).toLocaleString()}
          </p>
        </div>
        <div className="slab border-gray-200 p-5">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
              <Receipt className="w-5 h-5 text-blue-600" />
            </div>
            <span className="text-sm text-gray-500">Total Transactions</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">{payments.length}</p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-1 border-b border-gray-200 mb-6">
        {(['all', 'completed', 'pending', 'failed'] as const).map(f => (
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

      {/* Payment List */}
      <div id={pg.anchorId} className="space-y-3 scroll-mt-4">
        {!loading && filtered.length === 0 && (
          <div className="text-center py-16 text-gray-400">
            <CreditCard className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>No payments found</p>
          </div>
        )}
        {pg.pageItems.map(payment => {
          const { label, icon: Icon, color } = statusConfig[payment.status];
          return (
            <div key={payment.id} className="slab border-gray-200 p-5 flex flex-col md:flex-row md:items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-[var(--surface-2)]/5 flex items-center justify-center flex-shrink-0">
                <CreditCard className="w-5 h-5 text-[#f0f5f0]" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-gray-900">{payment.type}</p>
                    {payment.car && <p className="text-sm text-gray-500">{payment.car}</p>}
                    <p className="text-xs text-gray-400 mt-0.5">Ref: {payment.reference}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-gray-900">PKR {payment.amount.toLocaleString()}</p>
                    <p className="text-xs text-gray-400">{new Date(payment.date).toLocaleDateString('en-PK', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-medium rounded-full border ${color}`}>
                  <Icon className="w-3.5 h-3.5" />
                  {label}
                </span>
                {payment.status === 'completed' && (
                  <button className="p-2 text-gray-400 hover:text-[#f0f5f0] rounded-lg hover:bg-gray-100 transition-colors" title="Download receipt">
                    <Download className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
      <Pagination page={pg.page} totalPages={pg.totalPages} total={pg.total} from={pg.from} to={pg.to} onChange={pg.setPage} label="payments" />
    </div>
  );
}

