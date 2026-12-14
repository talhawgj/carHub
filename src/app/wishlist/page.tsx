'use client';

import { useState, useEffect } from 'react';
import { Heart } from 'lucide-react';
import Link from 'next/link';
import { EmptyState } from '@/components/ui/EmptyState';
import { CardSkeleton } from '@/components/ui/Skeleton';
import { normalizeCarsFromDb } from '@/lib/carTransform';
import { getSupabaseClient } from '@/lib/supabase';
import type { Car } from '@/types';
import { usePagination, Pagination } from '@/components/ui/Pagination';

function CarCard({ car, onRemove }: { car: Car, onRemove: (id: string) => void }) {
  const img = car.images?.[car.primary_image_index || 0];
  
  return (
    <Link href={`/cars/${car.id}`} style={{ display: 'block', height: '100%', textDecoration: 'none' }}>
      <div className="car-card" style={{ height: '100%' }}>
        {/* Image */}
        <div style={{ position: 'relative', aspectRatio: '16 / 11', background: 'var(--gray-200)', overflow: 'hidden' }}>
          {img ? (
            <img src={img} alt={`${car.year} ${car.make} ${car.model}`} style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform .4s' }}
              onMouseEnter={e => (e.currentTarget.style.transform = 'scale(1.05)')}
              onMouseLeave={e => (e.currentTarget.style.transform = 'scale(1)')} />
          ) : (
            <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2.5rem', color: '#86a8a6' }}>🚗</div>
          )}
          <div style={{ position: 'absolute', top: 8, left: 8, display: 'flex', gap: 5 }}>
            {car.tags?.includes('Featured') && <span className="badge badge-orange">Featured</span>}
          </div>
          <button onClick={(e) => { e.preventDefault(); e.stopPropagation(); onRemove(car.id); }} style={{ position: 'absolute', top: 8, right: 8, width: 30, height: 30, borderRadius: '50%', background: 'var(--surface)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '.9rem', boxShadow: '0 2px 6px rgba(0,0,0,.15)', color: '#fb7185' }}>
            🗑️
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: '12px 14px 14px', flex: 1, display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ fontWeight: 700, fontSize: '.95rem', lineHeight: 1.25, minHeight: '2.5em', color: '#f0f5f0', marginBottom: 6, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
            {car.year} {car.make} {car.model}
          </h3>
          {/* Specs row */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 10px', marginBottom: 10, padding: '6px 0', borderTop: '1px solid #f3f4f6', borderBottom: '1px solid #f3f4f6' }}>
            <div style={{ fontSize: '.72rem', color: '#9fbbb8', display: 'flex', alignItems: 'center', gap: 3 }}>
              📏 {car.mileage ? `${(car.mileage/1000).toFixed(0)}k km` : '—'}
            </div>
            <div style={{ fontSize: '.72rem', color: '#9fbbb8', display: 'flex', alignItems: 'center', gap: 3 }}>
              ⛽ {car.fuelType || '—'}
            </div>
            <div style={{ fontSize: '.72rem', color: '#9fbbb8', display: 'flex', alignItems: 'center', gap: 3 }}>
              ⚙️ {car.transmission?.charAt(0).toUpperCase()}
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginTop: 'auto' }}>
            <span style={{ whiteSpace: 'nowrap', fontWeight: 800, fontSize: '1.05rem', color: 'var(--mint)' }}>
              Rs. {car.price.toLocaleString()}
            </span>
            <span style={{ fontSize: '.72rem', background: 'var(--surface-raised)', color: '#d0dfdc', padding: '2px 8px', borderRadius: 999, fontWeight: 600, textTransform: 'capitalize' }}>
              {car.condition}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}

export default function WishlistPage() {
  const [wishlistCars, setWishlistCars] = useState<Car[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchWishlistCars = async () => {
      try {
        const wishlistIds = JSON.parse(localStorage.getItem('wishlist') || '[]');

        if (wishlistIds.length === 0) {
          setWishlistCars([]);
          setLoading(false);
          return;
        }

        const supabase = getSupabaseClient();
        const { data, error } = await supabase
          .from('cars')
          .select('*')
          .in('id', wishlistIds);

        if (error) throw error;
        setWishlistCars(normalizeCarsFromDb(data));
      } catch (err) {
        console.error('Error fetching wishlist cars:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchWishlistCars();
  }, []);

  const pg = usePagination(wishlistCars, 12);

  const removeFromWishlist = (carId: string) => {
    const wishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');
    const updated = wishlist.filter((id: string) => id !== carId);
    localStorage.setItem('wishlist', JSON.stringify(updated));
    setWishlistCars(wishlistCars.filter((car) => car.id !== carId));
  };

  return (
    <div style={{ minHeight: '100vh', paddingBottom: 48 }}>
      {/* Header */}
      <div className="page-banner" style={{ padding: '28px 0' }}>
        <div className="container">
          <Link href="/cars" style={{ color: 'rgba(255,255,255,.7)', fontSize: '.85rem', display: 'inline-block', marginBottom: 12 }}>
            ← Back to Cars
          </Link>
          <h1 style={{ fontWeight: 800, fontSize: '1.6rem' }}>Saved Vehicles</h1>
          <p style={{ color: 'rgba(255,255,255,.75)', fontSize: '.875rem', marginTop: 4 }}>
            {loading ? 'Loading...' : `${wishlistCars.length} vehicle(s) saved`}
          </p>
        </div>
      </div>

      <div className="container" style={{ paddingTop: 32 }}>
        {loading ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 240px), 1fr))', gap: 16 }} role="status" aria-label="Loading">
            {[0, 1, 2, 3].map((n) => <CardSkeleton key={n} />)}
          </div>
        ) : wishlistCars.length > 0 ? (
          <>
            <div id={pg.anchorId} className="scroll-mt-28" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 240px), 1fr))', gap: 16 }}>
              {pg.pageItems.map((car) => (
                <CarCard key={car.id} car={car} onRemove={removeFromWishlist} />
              ))}
            </div>
            <Pagination page={pg.page} totalPages={pg.totalPages} total={pg.total} from={pg.from} to={pg.to} onChange={pg.setPage} label="vehicles" />
          </>
        ) : (
          <EmptyState
            icon={Heart}
            title="No saved vehicles"
            description="You haven't added any vehicles to your wishlist yet."
            action={<Link href="/cars" className="btn-3d btn-3d-orange">Browse vehicles</Link>}
          />
        )}
      </div>
    </div>
  );
}
