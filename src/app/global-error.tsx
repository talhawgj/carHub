'use client';

import { useEffect } from 'react';

/** Last-resort boundary for errors in the root layout (which error.tsx can't catch). */
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error('Global error:', error);
  }, [error]);

  return (
    <html lang="en">
      <body style={{ margin: 0, minHeight: '100vh', display: 'grid', placeItems: 'center', background: '#0b1214', color: '#f0f5f0', fontFamily: 'system-ui, sans-serif' }}>
        <div style={{ maxWidth: 420, padding: 24, textAlign: 'center' }}>
          <h1 style={{ fontSize: 20, margin: '0 0 8px' }}>Something went wrong</h1>
          <p style={{ fontSize: 14, opacity: 0.7, margin: '0 0 16px', wordBreak: 'break-word' }}>{error.message || 'The page could not be loaded.'}</p>
          <button onClick={reset} style={{ padding: '10px 18px', borderRadius: 10, border: 0, fontWeight: 700, cursor: 'pointer' }}>Try again</button>
        </div>
      </body>
    </html>
  );
}
