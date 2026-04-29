import { SiteType, Amenity } from '@campdate/shared';
import { useSearchStore } from '../store/searchStore';

const SITE_TYPES: { value: SiteType; label: string; icon: string }[] = [
  { value: 'tent',  label: 'Tent',  icon: '⛺' },
  { value: 'rv',    label: 'RV',    icon: '🚐' },
  { value: 'cabin', label: 'Cabin', icon: '🏕️' },
  { value: 'group', label: 'Group', icon: '👥' },
];

const AMENITIES: { value: Amenity; label: string; icon: string }[] = [
  { value: 'hookups',      label: 'Hookups',      icon: '⚡' },
  { value: 'water',        label: 'Water',        icon: '💧' },
  { value: 'showers',      label: 'Showers',      icon: '🚿' },
  { value: 'restrooms',    label: 'Restrooms',    icon: '🚻' },
  { value: 'fire_ring',    label: 'Fire Ring',    icon: '🔥' },
  { value: 'picnic_table', label: 'Picnic Table', icon: '🪑' },
];

export default function FilterSidebar() {
  const { filters, setFilters } = useSearchStore();

  function toggleSiteType(type: SiteType) {
    const current = filters.siteTypes;
    setFilters({
      siteTypes: current.includes(type) ? current.filter((t) => t !== type) : [...current, type],
    });
  }

  function toggleAmenity(amenity: Amenity) {
    const current = filters.amenities;
    setFilters({
      amenities: current.includes(amenity)
        ? current.filter((a) => a !== amenity)
        : [...current, amenity],
    });
  }

  return (
    <aside className="w-full lg:w-64 shrink-0">
      <div className="bg-white rounded-2xl border border-stone-100 shadow-sm p-5 space-y-6 sticky top-4">
        <h2 className="font-semibold text-stone-900">Filters</h2>

        {/* Sort */}
        <div>
          <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wide mb-2">
            Sort By
          </label>
          <select
            value={filters.sortBy}
            onChange={(e) =>
              setFilters({ sortBy: e.target.value as 'distance' | 'price' | 'rating' })
            }
            className="input-base text-sm py-2"
          >
            <option value="distance">Distance</option>
            <option value="price">Price (low to high)</option>
            <option value="rating">Rating</option>
          </select>
        </div>

        {/* Site type */}
        <div>
          <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wide mb-2">
            Site Type
          </label>
          <div className="space-y-2">
            {SITE_TYPES.map((t) => (
              <label key={t.value} className="flex items-center gap-2.5 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={filters.siteTypes.includes(t.value)}
                  onChange={() => toggleSiteType(t.value)}
                  className="w-4 h-4 rounded border-stone-300 text-forest-600 focus:ring-forest-400"
                />
                <span className="text-sm text-stone-700 group-hover:text-stone-900">
                  {t.icon} {t.label}
                </span>
              </label>
            ))}
          </div>
        </div>

        {/* Amenities */}
        <div>
          <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wide mb-2">
            Amenities
          </label>
          <div className="space-y-2">
            {AMENITIES.map((a) => (
              <label key={a.value} className="flex items-center gap-2.5 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={filters.amenities.includes(a.value)}
                  onChange={() => toggleAmenity(a.value)}
                  className="w-4 h-4 rounded border-stone-300 text-forest-600 focus:ring-forest-400"
                />
                <span className="text-sm text-stone-700 group-hover:text-stone-900">
                  {a.icon} {a.label}
                </span>
              </label>
            ))}
          </div>
        </div>

        {/* Pet friendly */}
        <div>
          <label className="flex items-center gap-2.5 cursor-pointer group">
            <input
              type="checkbox"
              checked={filters.petFriendly}
              onChange={(e) => setFilters({ petFriendly: e.target.checked })}
              className="w-4 h-4 rounded border-stone-300 text-forest-600 focus:ring-forest-400"
            />
            <span className="text-sm font-medium text-stone-700 group-hover:text-stone-900">
              🐾 Pet-friendly only
            </span>
          </label>
        </div>

        {/* Reset */}
        <button
          onClick={() =>
            setFilters({ sortBy: 'distance', siteTypes: [], amenities: [], petFriendly: false })
          }
          className="text-sm text-forest-600 hover:text-forest-700 font-medium underline underline-offset-2"
        >
          Reset filters
        </button>
      </div>
    </aside>
  );
}
