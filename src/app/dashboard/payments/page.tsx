'use client';

import { useState } from 'react';
import { CreditCard, CheckCircle, Clock, XCircle, Receipt, Download } from 'lucide-react';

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

const DEMO_PAYMENTS: PaymentRecord[] = [
  { id: '1', type: 'Autofy Inspection', amount: 4999, status: 'completed', date: '2024-10-20', reference: 'INS-20241020-001', car: '2019 Toyota Corolla' },
  { id: '2', type: 'Auction Registration', amount: 500, status: 'completed', date: '2024-10-15', reference: 'AUC-20241015-042', car: '2021 Honda Civic' },
  { id: '3', type: 'Autofy Inspection', amount: 4999, status: 'pending', date: '2024-10-25', reference: 'INS-20241025-003', car: '2020 Suzuki Swift' },
  { id: '4', type: 'Listing Fee', amount: 999, status: 'failed', date: '2024-10-10', reference: 'LST-20241010-021', car: '2018 Honda Vezel' },
];

const statusConfig = {
  completed: { label: 'Completed', icon: CheckCircle, color: 'text-green-600 bg-green-50 border-green-200' },
  pending: { label: 'Pending', icon: Clock, color: 'text-yellow-600 bg-yellow-50 border-yellow-200' },
  failed: { label: 'Failed', icon: XCircle, color: 'text-red-600 bg-red-50 border-red-200' },
};

export default function PaymentsPage() {
  const [filter, setFilter] = useState<'all' | PaymentStatus>('all');

  const filtered = filter === 'all' ? DEMO_PAYMENTS : DEMO_PAYMENTS.filter(p => p.status === filter);

  const total = DEMO_PAYMENTS.filter(p => p.status === 'completed').reduce((s, p) => s + p.amount, 0);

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
            PKR {DEMO_PAYMENTS.filter(p => p.status === 'pending').reduce((s, p) => s + p.amount, 0).toLocaleString()}
          </p>
        </div>
        <div className="slab border-gray-200 p-5">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
              <Receipt className="w-5 h-5 text-blue-600" />
            </div>
            <span className="text-sm text-gray-500">Total Transactions</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">{DEMO_PAYMENTS.length}</p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-1 border-b border-gray-200 mb-6">
        {(['all', 'completed', 'pending', 'failed'] as const).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2.5 text-sm font-medium capitalize border-b-2 transition-colors ${
              filter === f ? 'border-[#86e0bc] text-[#86e0bc]' : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Payment List */}
      <div className="space-y-3">
        {filtered.length === 0 && (
          <div className="text-center py-16 text-gray-400">
            <CreditCard className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>No payments found</p>
          </div>
        )}
        {filtered.map(payment => {
          const { label, icon: Icon, color } = statusConfig[payment.status];
          return (
            <div key={payment.id} className="slab border-gray-200 p-5 flex flex-col md:flex-row md:items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-[#0d2c33]/5 flex items-center justify-center flex-shrink-0">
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
    </div>
  );
}

