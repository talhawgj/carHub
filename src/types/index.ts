// =================================================================================
// CarHub / CarMandi Unified Application Types
// =================================================================================

export type UserRole = 'buyer' | 'seller' | 'dealer' | 'inspector' | 'admin';
export type ListingStatus = 'draft' | 'pending_inspection' | 'active' | 'sold' | 'unsold' | 'relisted';
export type SaleType = 'auction' | 'direct';
export type AuctionStatus = 'scheduled' | 'active' | 'closing' | 'closed';
export type InspectionStatus = 'pending' | 'scheduled' | 'in_progress' | 'completed' | 'cancelled';
export type InspectionResult = 'pass' | 'fail' | 'na';
export type PaymentType = 'inspection_fee' | 'success_fee' | 'deposit';
export type PaymentStatus = 'pending' | 'completed' | 'failed';

export interface Profile {
  id: string;
  email?: string;
  phone?: string;
  name: string;
  city?: string;
  avatar_url?: string;
  role: UserRole;
  is_verified: boolean;
  cnic_hash?: string;
  created_at: string;
  updated_at?: string;
}

export interface User extends Profile {}

export interface AdminUser {
  id: string;
  email: string;
  user_metadata?: {
    full_name?: string;
    role?: string;
  };
}

export interface Make {
  id: string;
  name: string;
  logo_url?: string;
  slug: string;
}

export interface Model {
  id: string;
  make_id: string;
  name: string;
  slug: string;
}

export interface CarSpecs {
  horsepower?: number;
  engine_size?: string;
  doors?: number;
  seats?: number;
  trunk_capacity?: string;
  mpg?: number;
  acceleration?: string;
  top_speed?: number;
  [key: string]: unknown;
}

export interface Listing {
  id: string;
  seller_id: string;
  make_id?: string;
  model_id?: string;
  title?: string;
  year: number;
  variant?: string;
  city: string;
  mileage?: number;
  condition?: string;
  fuel_type?: string;
  transmission?: string;
  color?: string;
  category?: string;
  description?: string;
  sale_type?: SaleType;
  demand_price: number;
  reserve_price?: number;
  status: ListingStatus;
  slug: string;
  images?: string[];
  primary_image_index?: number;
  tags?: string[];
  specs?: CarSpecs;
  is_available?: boolean;
  created_at: string;
  updated_at?: string;
  // Joins
  makes?: { name: string; logo_url?: string } | null;
  models?: { name: string } | null;
  seller?: { name: string; phone?: string; email?: string } | null;
  auctions?: Auction[] | null;
  inspections?: Inspection[] | null;
}

export interface Auction {
  id: string;
  listing_id: string;
  starts_at: string;
  ends_at: string;
  status: AuctionStatus;
  current_highest_bid: number;
  min_increment: number;
  bid_count: number;
  winner_bid_id?: string;
  reserve_met: boolean;
  created_at: string;
  // Joins
  listing?: Listing;
  listings?: Listing;
}

export interface Bid {
  id: string;
  auction_id: string;
  bidder_id: string;
  amount: number;
  placed_at: string;
  is_winner: boolean;
  bidder_name?: string;
}

export interface Inspection {
  id: string;
  listing_id: string;
  inspector_id?: string;
  booked_at: string;
  scheduled_at?: string;
  completed_at?: string;
  status: InspectionStatus;
  total_checkpoints: number;
  overall_score?: number;
  report_url?: string;
  photo_urls?: string[];
  notes?: string;
  created_at: string;
  listings?: Listing;
}

export interface InspectionCheckpoint {
  id: string;
  inspection_id: string;
  category: string;
  name: string;
  result: InspectionResult;
  notes?: string;
  photo_url?: string;
}

export interface Payment {
  id: string;
  user_id: string;
  listing_id?: string;
  type: PaymentType;
  amount: number;
  status: PaymentStatus;
  gateway?: string;
  gateway_ref?: string;
  paid_at?: string;
  created_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  body: string;
  type: string;
  channel: string;
  is_read: boolean;
  sent_at: string;
}

export interface WishlistItem {
  id: string;
  user_id: string;
  listing_id: string;
  added_at: string;
  listing?: Listing;
}

export interface ContactInquiry {
  id: string;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  listing_id?: string;
  read: boolean;
  created_at: string;
}

// Compatibility Car interface for legacy components & classifieds browsing
export interface Car {
  id: string;
  title?: string;
  make: string;
  model: string;
  year: number;
  variant?: string;
  city?: string;
  description?: string;
  price: number;
  condition?: string;
  mileage?: number;
  fuelType?: string;
  fuel_type?: string;
  transmission?: string;
  color?: string;
  category?: string;
  tags?: string[];
  specs?: CarSpecs;
  images?: string[];
  primary_image_index?: number;
  is_available?: boolean;
  seller_id?: string;
  created_at?: string;
  updated_at?: string;
}

export interface FilterOptions {
  searchTerm?: string;
  make?: string;
  year?: number;
  category?: string;
  condition?: string;
  transmission?: string;
  fuelType?: string;
  minPrice?: number;
  maxPrice?: number;
  minYear?: number;
  maxYear?: number;
  sortBy?: string;
}
