'use client';

import { useState, use } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/authContext';
import { createInspectionCheckoutSession } from '@/app/actions/payments';
import { 
  Calendar, 
  Clock, 
  ShieldCheck, 
  CheckCircle, 
  AlertCircle, 
  ArrowRight, 
  CreditCard,
  Sparkles 
} from 'lucide-react';

const DATES = Array.from({ length: 7 }, (_, i) => {
  const d = new Date();
  d.setDate(d.getDate() + i + 1);
  return d;
});

const TIME_SLOTS = [
  '09:00 AM',
  '10:30 AM',
  '12:00 PM',
  '02:00 PM',
  '03:30 PM',
  '05:00 PM',
];

export default function BookInspectionPage({
  params,
}: {
  params: Promise<{ listingId: string }>;
}) {
  const resolvedParams = use(params);
  const listingId = resolvedParams.listingId;

  const { user } = useAuth();
  const router = useRouter();

  const [selectedDate, setSelectedDate] = useState<Date>(DATES[0]);
  const [selectedTime, setSelectedTime] = useState<string>(TIME_SLOTS[0]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleBook = async () => {
    if (!selectedDate || !selectedTime) {
      setError('Please select both an inspection date and time slot.');
      return;
    }

    if (!user) {
      setError('Please sign in to proceed with inspection booking.');
      router.push('/login');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await createInspectionCheckoutSession(
        listingId,
        selectedDate.toISOString(),
        selectedTime
      );

      if (res.success && res.url) {
        router.push(res.url);
      } else {
        setError(res.message || 'Failed to initiate checkout.');
      }
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen py-12">
      <div className="container mx-auto px-4 max-w-2xl">
        
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 text-xs font-bold uppercase tracking-wider mb-2">
            <ShieldCheck className="w-4 h-4" />
            <span>Autofy Certified 200-Point Inspection</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Schedule Vehicle Inspection
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-md mx-auto">
            Choose your preferred date and time. An Autofy certified engineer will inspect your vehicle on-site.
          </p>
        </div>

        {/* Card */}
        <div className="slab !rounded-3xl p-6 sm:p-8 space-y-8">
          {error && (
            <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Date Picker */}
          <div>
            <div className="flex items-center gap-2 text-xs font-black text-slate-900 uppercase tracking-wider mb-3">
              <Calendar className="w-4 h-4 text-orange-500" />
              <span>1. Select Inspection Date</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {DATES.map((d, i) => {
                const isSelected = selectedDate.toDateString() === d.toDateString();
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setSelectedDate(d)}
                    className={`p-3.5 rounded-2xl border text-center transition-all ${
                      isSelected
                        ? 'border-orange-500 bg-orange-50/30 text-orange-600 ring-2 ring-orange-500/20 shadow-sm'
                        : 'border-slate-200 bg-white hover:border-slate-300 text-slate-700'
                    }`}
                  >
                    <div className="text-[10px] font-bold text-slate-400 uppercase">
                      {d.toLocaleDateString('en-US', { weekday: 'short' })}
                    </div>
                    <div className="text-lg font-black text-slate-900 mt-0.5">
                      {d.getDate()}
                    </div>
                    <div className="text-[10px] font-semibold text-slate-500">
                      {d.toLocaleDateString('en-US', { month: 'short' })}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Time Slots */}
          <div>
            <div className="flex items-center gap-2 text-xs font-black text-slate-900 uppercase tracking-wider mb-3">
              <Clock className="w-4 h-4 text-orange-500" />
              <span>2. Select Preferred Time Slot</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {TIME_SLOTS.map((t, i) => {
                const isSelected = selectedTime === t;
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setSelectedTime(t)}
                    className={`py-3 px-4 rounded-xl border text-xs font-bold transition-all text-center ${
                      isSelected
                        ? 'border-orange-500 bg-orange-500 text-white shadow-md shadow-orange-500/20'
                        : 'border-slate-200 bg-white hover:border-slate-300 text-slate-700'
                    }`}
                  >
                    {t}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Pricing Summary */}
          <div className="well p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-900">Autofy 200+ Point Inspection Fee</p>
              <p className="text-[11px] text-slate-400">Includes digital report & auction certification</p>
            </div>
            <div className="text-xl font-black text-slate-900">PKR 5,000</div>
          </div>

          {/* Submit Button */}
          <button
            type="button"
            onClick={handleBook}
            disabled={loading}
            className="btn-3d btn-3d-orange w-full !py-4 !font-black !text-sm disabled:opacity-70 flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Processing Appointment...</span>
              </>
            ) : (
              <>
                <CreditCard className="w-4 h-4" />
                <span>Proceed to Payment (PKR 5,000)</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>

      </div>
    </div>
  );
}
