'use client';

import { useMemo } from 'react';
import { Select, type SelectChangeEvent, type SelectOption } from './Select';
import { CITY_OPTIONS } from '@/lib/pakistan-cities';

interface CitySelectProps {
  value: string;
  onChange: (e: SelectChangeEvent) => void;
  name?: string;
  /** When set, adds an empty first option with this label (for filters), e.g. "All Cities". */
  allLabel?: string;
  placeholder?: string;
  className?: string;
  required?: boolean;
  id?: string;
}

/** Searchable dropdown of every Pakistani city, grouped by province. */
export function CitySelect({ allLabel, placeholder = 'Select city', ...rest }: CitySelectProps) {
  const options = useMemo<SelectOption[]>(
    () => (allLabel ? [{ value: '', label: allLabel }, ...CITY_OPTIONS] : CITY_OPTIONS),
    [allLabel]
  );
  return <Select {...rest} options={options} placeholder={placeholder} searchable aria-label="City" />;
}
