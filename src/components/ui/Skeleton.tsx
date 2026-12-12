/** Shimmering placeholder. Sizing comes from className. */
export function Skeleton({ className = '' }: { className?: string }) {
  return <div aria-hidden className={`skeleton ${className}`} />;
}

/** Placeholder matching the AuctionCard / CarCard slab. */
export function CardSkeleton() {
  return (
    <div className="slab overflow-hidden" aria-busy="true" aria-label="Loading">
      <Skeleton className="h-52 !rounded-none" />
      <div className="p-5 space-y-3">
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-3 w-1/2" />
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-11 w-full" />
      </div>
    </div>
  );
}
