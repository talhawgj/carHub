'use client';

import { useEffect } from 'react';

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error('Page error:', error);
  }, [error]);

  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 text-center px-4">
      <h2 className="text-xl font-bold">Something went wrong</h2>
      <p className="text-sm text-slate-400 max-w-md">{error.message || 'This page could not be loaded.'}</p>
      <button onClick={reset} className="btn-3d btn-3d-orange">Try again</button>
    </div>
  );
}
