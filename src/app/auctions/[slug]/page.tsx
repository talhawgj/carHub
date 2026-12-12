import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { createAdminSupabaseClient } from '@/lib/supabaseServer';
import { AuctionDetailClient } from '@/components/auctions/AuctionDetailClient';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const supabase = createAdminSupabaseClient();

  const { data: auction } = await supabase
    .from('auctions')
    .select(`
      listings!inner (
        year,
        variant,
        makes ( name ),
        models ( name )
      )
    `)
    .eq('listings.slug', slug)
    .maybeSingle();

  if (!auction) {
    return {
      title: 'Auction Not Found | CarMandi',
      description: 'The requested car auction was not found or has ended.',
    };
  }

  const listing = auction.listings[0];
  if (!listing) {
    return {
      title: 'Auction Not Found | CarMandi',
      description: 'The requested car auction was not found or has ended.',
    };
  }
  const makeName = listing.makes?.[0]?.name || '';
  const modelName = listing.models?.[0]?.name || '';
  const title = `${listing.year} ${makeName} ${modelName} ${listing.variant || ''} | CarMandi Live Auction`;

  return {
    title,
    description: `Live bidding on certified ${title}. Verified with Autofy 200+ point inspection report.`,
    openGraph: {
      title,
      description: `Live bidding on certified ${title} on CarMandi.`,
    },
  };
}

export default async function AuctionPage({ params }: PageProps) {
  const { slug } = await params;
  const supabase = createAdminSupabaseClient();

  // Fetch auction with listing and initial bids
  const { data: aucData, error } = await supabase
    .from('auctions')
    .select(`
      id,
      current_highest_bid,
      min_increment,
      bid_count,
      ends_at,
      starts_at,
      reserve_met,
      status,
      listings!inner (
        id,
        year,
        variant,
        city,
        mileage,
        fuel_type,
        transmission,
        color,
        description,
        slug,
        images,
        demand_price,
        makes ( name ),
        models ( name )
      )
    `)
    .eq('listings.slug', slug)
    .maybeSingle();

  if (error || !aucData) {
    notFound();
  }

  // Fetch initial bids
  const { data: bidsData } = await supabase
    .from('bids')
    .select('id, bidder_id, amount, placed_at')
    .eq('auction_id', aucData.id)
    .order('amount', { ascending: false })
    .limit(10);

  const formattedBids = (bidsData || []).map((b) => ({
    id: b.id,
    bidder: `Bidder ***${b.bidder_id.slice(-4).toUpperCase()}`,
    amount: b.amount,
    time: new Date(b.placed_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  }));

  const listing = aucData.listings[0];
  if (!listing) {
    notFound();
  }
  const formattedAuction = {
    id: aucData.id,
    listing_id: listing.id,
    slug: listing.slug,
    title: `${listing.year} ${listing.makes?.[0]?.name || ''} ${listing.models?.[0]?.name || ''} ${listing.variant || ''}`.trim(),
    make: listing.makes?.[0]?.name || 'Vehicle',
    model: listing.models?.[0]?.name || '',
    year: listing.year,
    variant: listing.variant,
    city: listing.city,
    mileage: listing.mileage || 0,
    fuel_type: listing.fuel_type || 'Gasoline',
    transmission: listing.transmission || 'Automatic',
    color: listing.color || 'Original',
    description: listing.description,
    images: listing.images || [],
    currentBid: aucData.current_highest_bid || 0,
    minIncrement: aucData.min_increment || 25000,
    bidCount: aucData.bid_count || 0,
    endsAt: aucData.ends_at,
    reserveMet: aucData.reserve_met,
    inspectionScore: 9.2,
    bids: formattedBids,
  };

  return <AuctionDetailClient initialAuction={formattedAuction} />;
}
