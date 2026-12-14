'use client';

import { createContext, useContext, type ReactNode } from 'react';
import { Car } from 'lucide-react';

const BrandContext = createContext<{ logoUrl: string | null }>({ logoUrl: null });

export function BrandProvider({ logoUrl, children }: { logoUrl: string | null; children: ReactNode }) {
  return <BrandContext.Provider value={{ logoUrl }}>{children}</BrandContext.Provider>;
}

/**
 * The site logo: the admin-uploaded image when set, otherwise the default
 * gradient tile with a car icon. `size` sets the box (e.g. "w-10 h-10").
 */
export function BrandMark({
  size = 'w-10 h-10',
  iconSize = 'w-5 h-5',
  className = '',
}: {
  size?: string;
  iconSize?: string;
  className?: string;
}) {
  const { logoUrl } = useContext(BrandContext);
  if (logoUrl) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={logoUrl} alt="" className={`${size} shrink-0 rounded-xl object-contain ${className}`} />;
  }
  return (
    <div
      className={`${size} shrink-0 rounded-xl bg-gradient-to-tr from-orange-500 to-amber-500 flex items-center justify-center text-white shadow-[0_3px_0_var(--edge-orange)] ${className}`}
    >
      <Car className={`${iconSize} stroke-[2.2]`} />
    </div>
  );
}
