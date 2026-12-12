'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function BuyerDashboardRedirect() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/dashboard/bids');
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center space-y-2">
        <div className="w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs font-bold text-slate-500">Redirecting to Unified Buyer Dashboard...</p>
      </div>
    </div>
  );
}
