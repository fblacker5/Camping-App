import { Amenity, SiteType } from '@campdate/shared';

const AMENITY_META: Record<Amenity, { label: string; icon: string }> = {
  hookups:      { label: 'Hookups',      icon: '⚡' },
  water:        { label: 'Water',        icon: '💧' },
  showers:      { label: 'Showers',      icon: '🚿' },
  restrooms:    { label: 'Restrooms',    icon: '🚻' },
  fire_ring:    { label: 'Fire Ring',    icon: '🔥' },
  picnic_table: { label: 'Picnic Table', icon: '🪑' },
  dump_station: { label: 'Dump Station', icon: '♻️' },
};

const SITE_META: Record<SiteType, { label: string; icon: string; color: string }> = {
  tent:   { label: 'Tent',  icon: '⛺', color: 'bg-forest-50 text-forest-700' },
  rv:     { label: 'RV',    icon: '🚐', color: 'bg-earth-50 text-earth-700' },
  cabin:  { label: 'Cabin', icon: '🏕️', color: 'bg-amber-50 text-amber-700' },
  group:  { label: 'Group', icon: '👥', color: 'bg-blue-50 text-blue-700' },
};

interface AmenityTagProps {
  amenity: Amenity;
  size?: 'sm' | 'md';
}

export function AmenityTag({ amenity, size = 'sm' }: AmenityTagProps) {
  const meta = AMENITY_META[amenity];
  if (!meta) return null;
  return (
    <span className={`tag bg-stone-100 text-stone-700 ${size === 'md' ? 'px-3 py-1.5 text-sm' : ''}`}>
      {meta.icon} {meta.label}
    </span>
  );
}

interface SiteTypeTagProps {
  siteType: SiteType;
  size?: 'sm' | 'md';
}

export function SiteTypeTag({ siteType, size = 'sm' }: SiteTypeTagProps) {
  const meta = SITE_META[siteType];
  if (!meta) return null;
  return (
    <span className={`tag ${meta.color} ${size === 'md' ? 'px-3 py-1.5 text-sm' : ''}`}>
      {meta.icon} {meta.label}
    </span>
  );
}
