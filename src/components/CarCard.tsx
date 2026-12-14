'use client';

import { Car } from '@/types';
import Image from 'next/image';
import { Fuel, Gauge, Settings2, ShieldCheck } from 'lucide-react';
import { Tilt } from '@/components/ui/Tilt';

interface CarCardProps {
  car: Car;
}

export function CarCard({ car }: CarCardProps) {
  return (
    <Tilt max={4} className="h-full">
      <div className="group slab slab-hover overflow-hidden flex flex-col h-full">
        <div className="relative h-48 bg-slate-200 overflow-hidden">
          {car.images && car.images.length > 0 ? (
            <Image
              src={car.images[0]}
              alt={car.title || `${car.make} ${car.model}`}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-700"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-slate-400 text-sm">No image</div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
          {car.condition && (
            <span className="absolute left-3 top-3 chip-3d capitalize" style={{ color: '#4ade80' }}>
              <ShieldCheck className="w-3.5 h-3.5" /> {car.condition}
            </span>
          )}
          {/* price floats above the image edge */}
          <span className="absolute -bottom-0 right-3 translate-y-0 chip-3d !text-base !px-3 !py-1.5 font-display tabular" style={{ color: 'var(--mint)' }}>
            Rs. {car.price.toLocaleString()}
          </span>
        </div>

        <div className="p-4 flex-1 flex flex-col gap-3">
          <h3 className="font-extrabold text-slate-900 text-lg tracking-tight">
            {car.year} {car.make} {car.model}
          </h3>
          <p className="text-slate-500 text-sm line-clamp-2">{car.description}</p>

          <div className="well grid grid-cols-3 gap-2 p-3 text-xs font-semibold text-slate-600 mt-auto">
            <div className="flex flex-col items-center gap-1 text-center">
              <Gauge className="w-4 h-4 text-slate-400" />
              <span className="tabular">{car.mileage?.toLocaleString()} km</span>
            </div>
            <div className="flex flex-col items-center gap-1 text-center capitalize">
              <Fuel className="w-4 h-4 text-slate-400" />
              <span>{car.fuelType}</span>
            </div>
            <div className="flex flex-col items-center gap-1 text-center capitalize">
              <Settings2 className="w-4 h-4 text-slate-400" />
              <span>{car.transmission}</span>
            </div>
          </div>

          <button className="btn-3d w-full">View Details</button>
        </div>
      </div>
    </Tilt>
  );
}
