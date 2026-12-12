'use client';

import { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { bookInspection } from '@/app/actions/inspections';
import { confirmMockPayment } from '@/app/actions/payments';
import Link from 'next/link';
import { CheckCircle2, AlertCircle, ArrowRight, ShieldCheck } from 'lucide-react';

function PaymentSuccessContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [status, setStatus] = useState<'processing' | 'success' | 'error'>('processing');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    const processPaymentAndBooking = async () => {
      try {
        const paymentId = searchParams.get('payment_id');
        const listingId = searchParams.get('listing_id');
        const dateStr = searchParams.get('date');
        const timeStr = searchParams.get('time');

        if (!paymentId || !listingId || !dateStr || !timeStr) {
          throw new Error('Missing required booking parameters.');
        }

        // 1. Confirm mock payment
        const paymentResult = await confirmMockPayment(paymentId);
        if (!paymentResult.success) throw new Error('Payment confirmation failed.');

        // 2. Finalize inspection booking
        const bookingResult = await bookInspection(listingId, dateStr, timeStr);
        if (!bookingResult.success) throw new Error(bookingResult.message);

        setStatus('success');
      } catch (err: any) {
        setStatus('error');
        setErrorMessage(err.message || 'An unknown error occurred.');
      }
    };

    processPaymentAndBooking();
  }, [searchParams]);

  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="slab !rounded-3xl max-w-md w-full space-y-6 p-8 sm:p-10 text-center">
        
        {status === 'processing' && (
          <div>
            <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <h2 className="text-xl font-black text-slate-900 mb-1">Processing Inspection Payment</h2>
            <p className="text-xs text-slate-400">Please do not close this window. Finalizing your appointment...</p>
          </div>
        )}

        {status === 'success' && (
          <div className="space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-sm">
              <CheckCircle2 className="w-9 h-9 stroke-[2.5]" />
            </div>
            <div>
              <h2 className="text-2xl font-black text-slate-900 tracking-tight">Booking Confirmed!</h2>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Your payment of PKR 5,000 was confirmed. Our Autofy engineer has been dispatched to your scheduled slot.
              </p>
            </div>

            <div className="well p-4 text-xs text-left space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-400 font-bold uppercase text-[10px]">Service</span>
                <span className="font-bold text-slate-800">Autofy 200+ Point Inspection</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-bold uppercase text-[10px]">Fee Paid</span>
                <span className="font-bold text-emerald-700">PKR 5,000 (Paid)</span>
              </div>
            </div>

            <div className="pt-2 flex flex-col gap-2">
              <Link
                href="/dashboard/garage"
                className="btn-3d w-full !py-3.5 !font-bold !text-xs flex items-center justify-center gap-2"
              >
                <span>View in My Garage</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/"
                className="w-full py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 font-bold text-xs transition"
              >
                Return to Marketplace
              </Link>
            </div>
          </div>
        )}

        {status === 'error' && (
          <div className="space-y-4">
            <div className="w-16 h-16 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
              <AlertCircle className="w-9 h-9 stroke-[2.5]" />
            </div>
            <div>
              <h2 className="text-xl font-black text-slate-900">Booking Unsuccessful</h2>
              <p className="text-xs text-slate-500 mt-1">{errorMessage}</p>
            </div>
            <Link
              href="/dashboard/garage"
              className="btn-3d inline-flex items-center gap-2 !px-5 !py-2.5 !text-xs !font-bold"
            >
              <span>Back to My Garage</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}

      </div>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-xs font-bold text-slate-400">Loading Confirmation...</div>}>
      <PaymentSuccessContent />
    </Suspense>
  );
}
