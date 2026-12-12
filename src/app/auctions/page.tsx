'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { CardSkeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { getSupabaseClient } from '@/lib/supabase';
import { AuctionCard, type AuctionCardData } from '@/components/auctions/AuctionCard';
import { 
  Search, 
  Filter, 
  RotateCcw, 
  Flame, 
  SlidersHorizontal,
  X
} from 'lucide-react';

function AuctionsContent() {
  const searchParams = useSearchParams();

  // Search & Filter state
  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '');
  const [selectedMake, setSelectedMake] = useState(searchParams.get('make') || '');
  const [selectedCity, setSelectedCity] = useState(searchParams.get('city') || '');
  const [minPrice, setMinPrice] = useState(searchParams.get('min_price') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('max_price') || '');
  const [sortBy, setSortBy] = useState('ending_soon');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const [auctions, setAuctions] = useState<AuctionCardData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAuctions = async () => {
      try {
        const supabase = getSupabaseClient();
        const { data, error } = await supabase
          .from('auctions')
          .select(`
            id,
            current_highest_bid,
            bid_count,
            ends_at,
            reserve_met,
            status,
            listings!inner (
              id,
              year,
              variant,
              city,
              slug,
              images,
              demand_price,
              makes ( name ),
              models ( name )
            )
          `)
          .eq('status', 'active');

        if (!error && data && data.length > 0) {
          const formatted: AuctionCardData[] = data.map((a: any) => ({
            id: a.id,
            slug: a.listings?.slug || a.id,
            make: a.listings?.makes?.name || 'Vehicle',
            model: a.listings?.models?.name || '',
            year: a.listings?.year || 2023,
            variant: a.listings?.variant || '',
            city: a.listings?.city || 'Lahore',
            currentBid: a.current_highest_bid || 0,
            bidCount: a.bid_count || 0,
            endsAt: a.ends_at,
            image: a.listings?.images?.[0] || null,
            inspectionScore: 9.3,
            reserveMet: a.reserve_met,
          }));
          setAuctions(formatted);
        } else {
          // Fallback demo data if DB is empty
          setAuctions([
            {
              id: 'auc-1',
              slug: 'toyota-yaris-ativ-x-2023',
              make: 'Toyota',
              model: 'Yaris ATIV X',
              year: 2023,
              variant: '1.5 CVT',
              city: 'Lahore',
              currentBid: 4350000,
              bidCount: 19,
              endsAt: new Date(Date.now() + 86400000 * 2.5).toISOString(),
              image: 'https://images.unsplash.com/photo-1606611013016-969c19ba27bb?auto=format&fit=crop&q=80&w=1000',
              inspectionScore: 9.4,
            },
            {
              id: 'auc-2',
              slug: 'honda-civic-rs-turbo-2022',
              make: 'Honda',
              model: 'Civic RS',
              year: 2022,
              variant: 'Turbo Oriel',
              city: 'Islamabad',
              currentBid: 7800000,
              bidCount: 32,
              endsAt: new Date(Date.now() + 86400000 * 1.2).toISOString(),
              image: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&q=80&w=1000',
              inspectionScore: 9.1,
            },
            {
              id: 'auc-3',
              slug: 'kia-sportage-awd-2023',
              make: 'KIA',
              model: 'Sportage',
              year: 2023,
              variant: 'AWD Panora',
              city: 'Karachi',
              currentBid: 6950000,
              bidCount: 14,
              endsAt: new Date(Date.now() + 86400000 * 4.1).toISOString(),
              image: 'https://images.unsplash.com/photo-1550529599-73fbcc4ec436?auto=format&fit=crop&q=80&w=1000',
              inspectionScore: 8.9,
            },
            {
              id: 'auc-4',
              slug: 'suzuki-alto-vxl-2024',
              make: 'Suzuki',
              model: 'Alto',
              year: 2024,
              variant: 'VXL AGS',
              city: 'Rawalpindi',
              currentBid: 2950000,
              bidCount: 8,
              endsAt: new Date(Date.now() + 86400000 * 5.3).toISOString(),
              image: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&q=80&w=1000',
              inspectionScore: 9.6,
            },
            {
              id: 'auc-5',
              slug: 'hyundai-tucson-gls-2022',
              make: 'Hyundai',
              model: 'Tucson',
              year: 2022,
              variant: 'GLS Sport',
              city: 'Lahore',
              currentBid: 8200000,
              bidCount: 27,
              endsAt: new Date(Date.now() + 86400000 * 0.8).toISOString(),
              image: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&q=80&w=1000',
              inspectionScore: 9.0,
            },
          ]);
        }
      } catch (err) {
        console.error('Fetch auctions error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAuctions();
  }, []);

  // Filter and sort logic
  const filteredAuctions = auctions
    .filter((a) => {
      const fullText = `${a.make} ${a.model} ${a.variant} ${a.year}`.toLowerCase();
      const matchesSearch = !searchTerm || fullText.includes(searchTerm.toLowerCase());
      const matchesMake = !selectedMake || a.make?.toLowerCase() === selectedMake.toLowerCase();
      const matchesCity = !selectedCity || a.city?.toLowerCase() === selectedCity.toLowerCase();
      const matchesMinPrice = !minPrice || a.currentBid >= Number(minPrice);
      const matchesMaxPrice = !maxPrice || a.currentBid <= Number(maxPrice);

      return matchesSearch && matchesMake && matchesCity && matchesMinPrice && matchesMaxPrice;
    })
    .sort((a, b) => {
      if (sortBy === 'ending_soon') return new Date(a.endsAt).getTime() - new Date(b.endsAt).getTime();
      if (sortBy === 'price_asc') return a.currentBid - b.currentBid;
      if (sortBy === 'price_desc') return b.currentBid - a.currentBid;
      if (sortBy === 'bids_high') return b.bidCount - a.bidCount;
      return 0;
    });

  const availableMakes = Array.from(new Set(auctions.map((a) => a.make).filter(Boolean)));
  const availableCities = Array.from(new Set(auctions.map((a) => a.city).filter(Boolean)));

  const handleResetFilters = () => {
    setSearchTerm('');
    setSelectedMake('');
    setSelectedCity('');
    setMinPrice('');
    setMaxPrice('');
    setSortBy('ending_soon');
  };

  const FilterSidebar = () => (
    <div className="slab p-6 space-y-6">
      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2 font-black text-slate-900 text-base">
          <Filter className="w-4 h-4 text-orange-500" />
          <span>Filters</span>
        </div>
        <button
          onClick={handleResetFilters}
          className="text-xs font-bold text-orange-600 hover:text-orange-700 flex items-center gap-1"
        >
          <RotateCcw className="w-3 h-3" />
          <span>Reset</span>
        </button>
      </div>

      {/* Keyword Search */}
      <div>
        <label className="block text-xs font-bold text-slate-700 mb-2">Keyword Search</label>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="e.g. RS Turbo, 2023..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="form-input w-full !pl-9 !pr-3 !py-2 !text-xs !font-medium"
          />
        </div>
      </div>

      {/* Make */}
      <div>
        <label className="block text-xs font-bold text-slate-700 mb-2">Car Brand / Make</label>
        <select
          value={selectedMake}
          onChange={(e) => setSelectedMake(e.target.value)}
          className="form-input w-full !px-3 !py-2 !text-xs !font-medium"
        >
          <option value="">All Brands</option>
          {availableMakes.map((make) => (
            <option key={make} value={make}>
              {make}
            </option>
          ))}
        </select>
      </div>

      {/* City */}
      <div>
        <label className="block text-xs font-bold text-slate-700 mb-2">City</label>
        <select
          value={selectedCity}
          onChange={(e) => setSelectedCity(e.target.value)}
          className="form-input w-full !px-3 !py-2 !text-xs !font-medium"
        >
          <option value="">All Cities</option>
          {availableCities.map((city) => (
            <option key={city} value={city}>
              {city}
            </option>
          ))}
        </select>
      </div>

      {/* Price Range */}
      <div>
        <label className="block text-xs font-bold text-slate-700 mb-2">Bid Range (PKR)</label>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            placeholder="Min"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            className="form-input w-full !px-3 !py-2 !text-xs !font-medium"
          />
          <input
            type="number"
            placeholder="Max"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            className="form-input w-full !px-3 !py-2 !text-xs !font-medium"
          />
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Page Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-slate-200 gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-orange-500 animate-ping" />
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                Live Car Auctions
              </h1>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Showing <span className="font-bold text-slate-800">{filteredAuctions.length}</span> active auction vehicles across Pakistan
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Mobile Filter Trigger */}
            <button
              onClick={() => setMobileFilterOpen(true)}
              className="slab lg:hidden flex items-center gap-2 px-3.5 py-2 text-xs font-bold text-slate-700"
            >
              <SlidersHorizontal className="w-4 h-4 text-orange-500" />
              <span>Filters</span>
            </button>

            {/* Sort Selector */}
            <div className="slab flex items-center gap-2 px-3 py-1.5">
              <span className="text-xs font-bold text-slate-400">Sort:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="text-xs font-bold text-slate-800 bg-transparent focus:outline-none cursor-pointer"
              >
                <option value="ending_soon">Ending Soonest</option>
                <option value="price_asc">Lowest Current Bid</option>
                <option value="price_desc">Highest Current Bid</option>
                <option value="bids_high">Most Bids</option>
              </select>
            </div>
          </div>
        </div>

        {/* Main Content Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-[17rem_minmax(0,1fr)] gap-8">
          
          {/* Desktop Sidebar */}
          <aside className="hidden lg:block">
            <div className="sticky top-28">
              <FilterSidebar />
            </div>
          </aside>

          {/* Mobile Filter Drawer */}
          {mobileFilterOpen && (
            <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex justify-end">
              <div className="w-80 max-w-[85vw] bg-white h-full p-6 overflow-y-auto space-y-6 animate-fade-in-up">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h3 className="font-black text-slate-900">Filter Auctions</h3>
                  <button onClick={() => setMobileFilterOpen(false)} className="p-1 text-slate-400 hover:text-slate-700">
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <FilterSidebar />
                <button
                  onClick={() => setMobileFilterOpen(false)}
                  className="btn-3d btn-3d-orange w-full !py-3 !text-xs !font-bold"
                >
                  Apply Filters ({filteredAuctions.length} Results)
                </button>
              </div>
            </div>
          )}

          {/* Cards Grid */}
          <main className="min-w-0">
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 min-[1750px]:grid-cols-4 gap-6" role="status" aria-label="Loading live auctions">
                {[0, 1, 2, 3, 4, 5].map((n) => (
                  <CardSkeleton key={n} />
                ))}
              </div>
            ) : filteredAuctions.length === 0 ? (
              <EmptyState
                icon={Flame}
                title="No auctions found"
                description="No active auctions currently match your search criteria. Try clearing your filters."
                action={
                  <button onClick={handleResetFilters} className="btn-3d">
                    Clear all filters
                  </button>
                }
              />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 min-[1750px]:grid-cols-4 gap-6">
                {filteredAuctions.map((auction) => (
                  <AuctionCard key={auction.id} auction={auction} />
                ))}
              </div>
            )}
          </main>

        </div>

      </div>
    </div>
  );
}

export default function AuctionsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-xs font-bold text-slate-400">Loading Auctions...</div>}>
      <AuctionsContent />
    </Suspense>
  );
}
