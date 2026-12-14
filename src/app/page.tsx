'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import CountUp from '@/components/ui/CountUp';
import { CardSkeleton } from '@/components/ui/Skeleton';
import { HeroScene, type HeroSceneData } from '@/components/ui/HeroScene';
import { getSupabaseClient } from '@/lib/supabase';
import { AuctionCard, type AuctionCardData } from '@/components/auctions/AuctionCard';
import { 
  Search, 
  ShieldCheck, 
  Gavel, 
  CheckCircle2, 
  ArrowRight, 
  Sparkles, 
  Zap, 
  Users, 
  Layers, 
  Car, 
  Timer, 
  Award,
  ChevronRight
} from 'lucide-react';

const BRANDS = [
  { name: 'Toyota', logo: 'https://cdn.worldvectorlogo.com/logos/toyota-2.svg', count: '140+ Listed' },
  { name: 'Honda', logo: 'https://cdn.worldvectorlogo.com/logos/honda-5.svg', count: '95+ Listed' },
  { name: 'Suzuki', logo: 'https://cdn.worldvectorlogo.com/logos/suzuki.svg', count: '180+ Listed' },
  { name: 'KIA', logo: 'https://cdn.worldvectorlogo.com/logos/kia-motors-1.svg', count: '45+ Listed' },
  { name: 'Hyundai', logo: 'https://cdn.worldvectorlogo.com/logos/hyundai-1.svg', count: '38+ Listed' },
  { name: 'Changan', logo: 'https://cdn.worldvectorlogo.com/logos/changan.svg', count: '24+ Listed' },
  { name: 'MG', logo: 'https://cdn.worldvectorlogo.com/logos/mg-motor-1.svg', count: '20+ Listed' },
  { name: 'Haval', logo: 'https://cdn.worldvectorlogo.com/logos/haval.svg', count: '18+ Listed' },
];

const BODY_TYPES = [
  { name: 'Sedan', icon: '🚗', query: 'sedan' },
  { name: 'SUV / Crossover', icon: '🚙', query: 'suv' },
  { name: 'Hatchback', icon: '🚘', query: 'hatchback' },
  { name: 'Luxury / Coupe', icon: '🏎️', query: 'coupe' },
];

const PRICE_RANGES = [
  { label: 'Under 15 Lacs', min: 0, max: 1500000 },
  { label: '15 - 30 Lacs', min: 1500000, max: 3000000 },
  { label: '30 - 60 Lacs', min: 3000000, max: 6000000 },
  { label: '60+ Lacs', min: 6000000, max: 50000000 },
];

const KEY_METRICS = [
  { to: 14, suffix: '-Day', label: 'Transparent Bidding', icon: Timer },
  { to: 200, suffix: '+', label: 'Point Autofy Inspection', icon: ShieldCheck },
  { to: 1.2, prefix: 'PKR ', suffix: 'B+', decimals: 1, label: 'Transaction Volume', icon: Award },
  { to: 100, suffix: '%', label: 'Verified Sellers & Bidders', icon: Users },
];

// Curated previews shown when the database is empty or unreachable.
function buildDemoAuctions(): AuctionCardData[] {
  return [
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
];
}

export default function Home() {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<'auction' | 'direct'>('auction');
  const [liveAuctions, setLiveAuctions] = useState<AuctionCardData[]>([]);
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
            listings!inner (
              id,
              year,
              variant,
              city,
              slug,
              images,
              makes ( name ),
              models ( name )
            )
          `)
          .eq('status', 'active')
          .order('ends_at', { ascending: true })
          .limit(6);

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
            inspectionScore: 9.2,
            reserveMet: a.reserve_met,
          }));
          setLiveAuctions(formatted);
        } else {
          setLiveAuctions(buildDemoAuctions());
        }
      } catch (err) {
        console.error('Failed to fetch auctions:', err);
        setLiveAuctions(buildDemoAuctions());
      } finally {
        setLoading(false);
      }
    };

    fetchAuctions();
  }, []);

  const lead = liveAuctions[0] ?? buildDemoAuctions()[0];
  const heroData: HeroSceneData | null = lead
    ? {
        slug: lead.slug,
        title: `${lead.year} ${lead.make ?? ''} ${lead.model ?? ''}`.trim(),
        image:
          lead.image ||
          'https://images.unsplash.com/photo-1606611013016-969c19ba27bb?auto=format&fit=crop&q=80&w=1000',
        currentBid: lead.currentBid || 0,
        endsAt: lead.endsAt,
        score: lead.inspectionScore ?? 9.2,
      }
    : null;

  return (
    <div className="min-h-screen flex flex-col">
      {/* ===== HERO ===== */}
      <section className="hero-shell relative -mt-[76px] pt-32 sm:pt-40 pb-24 sm:pb-32 text-white overflow-hidden rounded-b-[40px]">
        <div aria-hidden className="iso-grid absolute inset-0 opacity-70" />
        <div className="container relative z-10 mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-14 lg:grid-cols-[1.05fr_1fr]">
            {/* copy + search */}
            <div className="space-y-6">
              <span className="chip-3d enter" style={{ color: '#a6ecd0' }}>
                <Sparkles className="w-3.5 h-3.5" /> Pakistan&apos;s #1 digital car auction marketplace
              </span>

              <h1 className="enter-blur section-heading text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-[1.05]">
                Bid with confidence.
                <br />
                <span className="text-shimmer">
                  Every car 200-pt verified.
                </span>
              </h1>

              <p className="enter text-base sm:text-lg text-[#b8ccc9] max-w-xl leading-relaxed" style={{ ["--i" as string]: 2 } as React.CSSProperties}>
                Skip unverified classifieds. Buy and sell through transparent 14-day live bidding backed by certified
                Autofy inspection reports.
              </p>

              <div className="enter glass rounded-3xl p-3 max-w-xl" style={{ ["--i" as string]: 3 } as React.CSSProperties}>
                <div className="flex gap-1 mb-3 p-1 rounded-xl bg-black/25 shadow-[inset_0_2px_4px_rgba(0,0,0,.35)]" role="tablist">
                  {([
                    ['auction', Gavel, 'Live Auctions'],
                    ['direct', Car, 'Buy-Now Cars'],
                  ] as const).map(([key, Icon, label]) => (
                    <button
                      key={key}
                      role="tab"
                      aria-selected={activeTab === key}
                      onClick={() => setActiveTab(key)}
                      className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold transition-all ${
                        activeTab === key
                          ? 'bg-orange-500 text-white shadow-[0_2px_0_#2f8f6e]'
                          : 'text-[#b8ccc9] hover:text-white'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {label}
                    </button>
                  ))}
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const target = activeTab === 'auction' ? '/auctions' : '/cars';
                    router.push(`${target}?search=${encodeURIComponent(searchTerm)}`);
                  }}
                  className="flex flex-col sm:flex-row gap-2"
                >
                  <div className="relative flex-1">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <input
                      type="text"
                      aria-label="Search make, model or city"
                      placeholder="Civic RS, Corolla, Lahore..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="form-input !bg-[#0b262c] !pl-12 !py-3.5 font-medium"
                    />
                  </div>
                  <button type="submit" className="btn-3d btn-3d-orange btn-3d-lg whitespace-nowrap">
                    Search <ArrowRight className="w-4 h-4" />
                  </button>
                </form>

                <div className="flex items-center gap-2 mt-3 px-1 flex-wrap text-xs text-[#b8ccc9]">
                  <span className="text-slate-400 font-semibold">Popular:</span>
                  {['Civic RS', 'Corolla Altis', 'Sportage', 'Yaris', 'Alto VXL'].map((keyword) => (
                    <Link
                      key={keyword}
                      href={`/auctions?search=${encodeURIComponent(keyword)}`}
                      className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 transition"
                    >
                      {keyword}
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            {/* 2.5D scene */}
            <div className="enter-blur hidden md:block" style={{ ["--base" as string]: "250ms" } as React.CSSProperties}>{heroData && <HeroScene data={heroData} />}</div>
          </div>
        </div>
      </section>

      {/* ===== METRICS: slabs overlapping the hero edge ===== */}
      <section className="relative z-20 -mt-14">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {KEY_METRICS.map((metric, i) => {
              const Icon = metric.icon;
              return (
                <div key={i} data-reveal="zoom" className="slab p-5 flex items-center gap-4" style={{ translate: `0 ${i % 2 ? 8 : 0}px` }}>
                  <div className="w-12 h-12 shrink-0 rounded-2xl bg-[#153a41] text-orange-400 flex items-center justify-center shadow-[0_4px_0_#04141a]">
                    <Icon className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="font-display text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight"><CountUp to={metric.to} prefix={metric.prefix} suffix={metric.suffix} decimals={metric.decimals} /></div>
                    <div className="text-xs font-semibold text-slate-500">{metric.label}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ===== LIVE AUCTIONS ===== */}
      <section className="py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div data-reveal className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
            <div>
              <div className="flex items-center gap-2 text-[#e8b052] font-extrabold text-xs tracking-wider uppercase mb-1">
                <span className="live-dot" />
                Closing soon
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">Featured live auctions</h2>
              <p className="text-sm text-slate-500 mt-1">
                Verified vehicles with certified Autofy reports. Highest bidder takes the keys.
              </p>
            </div>
            <Link href="/auctions" className="btn-3d btn-3d-white self-start md:self-auto">
              Explore all auctions <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" aria-busy>
              {[0, 1, 2].map((n) => (
                <CardSkeleton key={n} />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {liveAuctions.map((auction) => (
                <AuctionCard key={auction.id} auction={auction} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ===== HOW IT WORKS: stepped path ===== */}
      <section className="py-20 bg-[#0d2c33]/70 iso-grid-light border-y border-[rgba(135,148,139,.25)]">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div data-reveal className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">How CarMandi works</h2>
            <p className="text-sm text-slate-500 mt-2">
              A transparent, safe process that gives buyers clarity and sellers full market value.
            </p>
          </div>

          <div className="relative grid grid-cols-1 md:grid-cols-4 gap-8">
            <div aria-hidden className="hidden md:block absolute top-9 left-[12%] right-[12%] border-t-2 border-dashed border-slate-300" />
            {[
              { step: '01', title: 'List your car', desc: 'Enter details, set a reserve price and request inspection in 2 minutes.', icon: Car },
              { step: '02', title: 'Autofy 200-pt check', desc: 'Certified inspectors evaluate engine, body, suspension and roadworthiness.', icon: ShieldCheck },
              { step: '03', title: '14-day live auction', desc: 'Verified buyers compete in an open bidding room with real-time countdowns.', icon: Gavel },
              { step: '04', title: 'Safe handover', desc: 'Secure payment and delivery handled with zero broker hassle.', icon: CheckCircle2 },
            ].map((st, idx) => {
              const Icon = st.icon;
              return (
                <div key={st.step} data-reveal className="relative text-center" style={{ translate: `0 ${idx * 10}px` }}>
                  <div className="relative mx-auto mb-5 w-[4.5rem] h-[4.5rem] rounded-3xl bg-[#153a41] text-orange-400 flex items-center justify-center shadow-[0_6px_0_#04141a,0_16px_28px_rgba(0,0,0,.4)]">
                    <Icon className="w-8 h-8" />
                    <span className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-orange-500 text-white text-[11px] font-extrabold flex items-center justify-center shadow-[0_2px_0_#2f8f6e]">
                      {st.step}
                    </span>
                  </div>
                  <h3 className="text-base font-extrabold text-slate-900 mb-1.5">{st.title}</h3>
                  <p className="text-xs text-slate-500 leading-relaxed max-w-[15rem] mx-auto">{st.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ===== BRANDS ===== */}
      <section className="py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div data-reveal className="mb-8">
            <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Browse by brand</h2>
            <p className="text-xs text-slate-500">Popular makes available across Pakistan</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4">
            {BRANDS.map((b) => (
              <Link
                key={b.name}
                href={`/auctions?make=${encodeURIComponent(b.name)}`}
                data-reveal="zoom"
                className="group slab slab-hover flex flex-col items-center justify-center p-5 text-center"
              >
                <div className="h-10 w-full flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={b.logo} alt="" onError={(e) => { e.currentTarget.style.display = "none"; }} className="brand-logo max-h-8 max-w-[70%] object-contain" loading="lazy" />
                </div>
                <span className="text-xs font-bold text-slate-800">{b.name}</span>
                <span className="text-[10px] text-slate-400 mt-0.5">{b.count}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ===== BUDGET: staircase ===== */}
      <section className="pb-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <h2 data-reveal className="text-lg font-extrabold text-slate-900 mb-8 text-center">Find vehicles within your budget</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:items-end">
            {PRICE_RANGES.map((r, i) => (
              <Link
                key={r.label}
                href={`/auctions?min_price=${r.min}&max_price=${r.max}`}
                className="group slab slab-hover flex items-center justify-between p-5"
                style={{ minHeight: `${5 + i * 1.25}rem` }}
              >
                <div>
                  <div className="font-display font-extrabold text-slate-900 group-hover:text-orange-600 transition">{r.label}</div>
                  <div className="text-[11px] text-slate-500">View active auctions</div>
                </div>
                <ArrowRight className="w-5 h-5 text-slate-400 group-hover:text-orange-600 group-hover:translate-x-1 transition-all" />
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
