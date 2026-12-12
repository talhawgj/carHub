import type { Car } from '@/types';
import type { Json } from '@/types/supabase';

export const MAX_CAR_PRICE = 99_999_999.99;

type CarDbPayload = Omit<Partial<Car>, 'fuelType' | 'specs'> & {
  fuel_type?: string;
  specs?: Json;
};

type DbCar = {
  id?: string | null;
  title?: string | null;
  description?: string | null;
  price?: number | null;
  mileage?: number | null;
  year?: number | null;
  make?: string | null;
  model?: string | null;
  category?: string | null;
  condition?: string | null;
  fuelType?: string | null;
  fuel_type?: string | null;
  transmission?: string | null;
  color?: string | null;
  tags?: string[] | null;
  specs?: unknown;
  images?: string[] | null;
  primary_image_index?: number | null;
  seller_id?: string | null;
  is_available?: boolean | null;
  created_at?: string | null;
  updated_at?: string | null;
};

export function normalizeCarFromDb(car: DbCar): Car {
  return {
    id: car.id || '',
    title: car.title || '',
    description: car.description || '',
    price: car.price ?? 0,
    mileage: car.mileage ?? 0,
    year: car.year ?? new Date().getFullYear(),
    make: car.make || '',
    model: car.model || '',
    city: (car as any).city || 'Lahore',
    category: (car.category as Car['category']) ?? 'sedan',
    condition: (car.condition as Car['condition']) ?? 'used',
    fuelType: (car.fuelType ?? car.fuel_type ?? 'gasoline') as Car['fuelType'],
    color: car.color || '',
    transmission: (car.transmission as Car['transmission']) ?? 'automatic',
    tags: car.tags ?? [],
    specs: (car.specs as Car['specs']) ?? {},
    images: car.images ?? [],
    primary_image_index: car.primary_image_index ?? 0,
    seller_id: car.seller_id || '',
    is_available: car.is_available ?? true,
    created_at: car.created_at || new Date().toISOString(),
    updated_at: car.updated_at || new Date().toISOString(),
  };
}

export function normalizeCarsFromDb(cars: DbCar[] | null | undefined): Car[] {
  return (cars || []).map(normalizeCarFromDb);
}

export function toCarDbPayload(car: Partial<Car>): CarDbPayload {
  // Never let clients set ownership/identity/timestamps.
  const {
    fuelType,
    specs,
    id: _id,
    seller_id: _sellerId,
    created_at: _createdAt,
    updated_at: _updatedAt,
    ...rest
  } = car as Partial<Car> & Record<string, unknown>;

  const payload: CarDbPayload = {
    ...rest,
  };

  if (typeof specs !== 'undefined') {
    payload.specs = specs as Json;
  }

  if (typeof fuelType !== 'undefined') {
    payload.fuel_type = fuelType;
  }

  return payload;
}

export function parseAndValidateCarPrice(value: unknown): number {
  const price = typeof value === 'number' ? value : Number(value);

  if (!Number.isFinite(price)) {
    throw new Error('Price must be a valid number');
  }

  if (price < 0) {
    throw new Error('Price cannot be negative');
  }

  if (price > MAX_CAR_PRICE) {
    throw new Error(`Price must be less than or equal to ${MAX_CAR_PRICE.toLocaleString()}`);
  }

  return Math.round(price * 100) / 100;
}