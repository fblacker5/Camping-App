import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { SiteType } from '@campdate/shared';
import { useSearchStore } from '../store/searchStore';
import DateRangePicker from './DateRangePicker';

const US_STATES = [
  { code: 'AL', name: 'Alabama' }, { code: 'AK', name: 'Alaska' },
  { code: 'AZ', name: 'Arizona' }, { code: 'AR', name: 'Arkansas' },
  { code: 'CA', name: 'California' }, { code: 'CO', name: 'Colorado' },
  { code: 'CT', name: 'Connecticut' }, { code: 'DE', name: 'Delaware' },
  { code: 'FL', name: 'Florida' }, { code: 'GA', name: 'Georgia' },
  { code: 'HI', name: 'Hawaii' }, { code: 'ID', name: 'Idaho' },
  { code: 'IL', name: 'Illinois' }, { code: 'IN', name: 'Indiana' },
  { code: 'IA', name: 'Iowa' }, { code: 'KS', name: 'Kansas' },
  { code: 'KY', name: 'Kentucky' }, { code: 'LA', name: 'Louisiana' },
  { code: 'ME', name: 'Maine' }, { code: 'MD', name: 'Maryland' },
  { code: 'MA', name: 'Massachusetts' }, { code: 'MI', name: 'Michigan' },
  { code: 'MN', name: 'Minnesota' }, { code: 'MS', name: 'Mississippi' },
  { code: 'MO', name: 'Missouri' }, { code: 'MT', name: 'Montana' },
  { code: 'NE', name: 'Nebraska' }, { code: 'NV', name: 'Nevada' },
  { code: 'NH', name: 'New Hampshire' }, { code: 'NJ', name: 'New Jersey' },
  { code: 'NM', name: 'New Mexico' }, { code: 'NY', name: 'New York' },
  { code: 'NC', name: 'North Carolina' }, { code: 'ND', name: 'North Dakota' },
  { code: 'OH', name: 'Ohio' }, { code: 'OK', name: 'Oklahoma' },
  { code: 'OR', name: 'Oregon' }, { code: 'PA', name: 'Pennsylvania' },
  { code: 'RI', name: 'Rhode Island' }, { code: 'SC', name: 'South Carolina' },
  { code: 'SD', name: 'South Dakota' }, { code: 'TN', name: 'Tennessee' },
  { code: 'TX', name: 'Texas' }, { code: 'UT', name: 'Utah' },
  { code: 'VT', name: 'Vermont' }, { code: 'VA', name: 'Virginia' },
  { code: 'WA', name: 'Washington' }, { code: 'WV', name: 'West Virginia' },
  { code: 'WI', name: 'Wisconsin' }, { code: 'WY', name: 'Wyoming' },
];

const SITE_TYPES: { value: SiteType; label: string; icon: string }[] = [
  { value: 'tent', label: 'Tent', icon: '⛺' },
  { value: 'rv', label: 'RV', icon: '🚐' },
  { value: 'cabin', label: 'Cabin', icon: '🏕️' },
  { value: 'group', label: 'Group', icon: '👥' },
];

export default function SearchForm() {
  const navigate = useNavigate();
  const { params, updateParam, search, isLoading, error } = useSearchStore();
  const [showFilters, setShowFilters] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    await search();
    navigate('/results');
  }

  function toggleSiteType(type: SiteType) {
    const current = params.siteType ?? [];
    const updated = current.includes(type)
      ? current.filter((t) => t !== type)
      : [...current, type];
    updateParam('siteType', updated);
  }

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-3xl mx-auto">
      <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl shadow-forest-900/20 p-6 sm:p-8 border border-white/50">
        {/* Date range — hero element */}
        <DateRangePicker
          arrivalDate={params.arrivalDate ?? ''}
          departureDate={params.departureDate ?? ''}
          onArrivalChange={(v) => updateParam('arrivalDate', v)}
          onDepartureChange={(v) => updateParam('departureDate', v)}
          className="mb-5"
        />

        {/* Divider */}
        <div className="border-t border-stone-100 my-5" />

        {/* Location row */}
        <div className="flex flex-col sm:flex-row gap-3 mb-5">
          <div className="flex-1">
            <label className="block text-sm font-semibold text-stone-600 mb-2 uppercase tracking-wide">
              State
            </label>
            <select
              value={params.state ?? ''}
              onChange={(e) => updateParam('state', e.target.value)}
              className="input-base bg-white appearance-none cursor-pointer"
              aria-label="Select state"
            >
              <option value="">All States</option>
              {US_STATES.map((s) => (
                <option key={s.code} value={s.code}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex-1">
            <label className="block text-sm font-semibold text-stone-600 mb-2 uppercase tracking-wide">
              Zip Code (optional)
            </label>
            <input
              type="text"
              inputMode="numeric"
              pattern="[0-9]{5}"
              maxLength={5}
              value={params.zipCode ?? ''}
              onChange={(e) => updateParam('zipCode', e.target.value)}
              placeholder="e.g. 94107"
              className="input-base"
              aria-label="Zip code"
            />
          </div>
        </div>

        {/* Optional filters toggle */}
        <button
          type="button"
          onClick={() => setShowFilters((v) => !v)}
          className="flex items-center gap-2 text-sm font-semibold text-forest-600 hover:text-forest-700 mb-4 transition-colors"
        >
          <svg
            className={`w-4 h-4 transition-transform ${showFilters ? 'rotate-180' : ''}`}
            fill="none" viewBox="0 0 24 24" stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
          {showFilters ? 'Hide filters' : 'More filters'}
        </button>

        {showFilters && (
          <div className="mb-5 space-y-4 animate-in fade-in-0 slide-in-from-top-2">
            {/* Site type */}
            <div>
              <label className="block text-sm font-semibold text-stone-600 mb-2 uppercase tracking-wide">
                Site Type
              </label>
              <div className="flex flex-wrap gap-2">
                {SITE_TYPES.map((t) => {
                  const selected = (params.siteType ?? []).includes(t.value);
                  return (
                    <button
                      key={t.value}
                      type="button"
                      onClick={() => toggleSiteType(t.value)}
                      className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium border transition-all ${
                        selected
                          ? 'bg-forest-600 border-forest-600 text-white shadow-sm'
                          : 'bg-white border-stone-200 text-stone-700 hover:border-forest-400 hover:text-forest-600'
                      }`}
                    >
                      <span>{t.icon}</span>
                      {t.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* People + Pet */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex-1">
                <label className="block text-sm font-semibold text-stone-600 mb-2 uppercase tracking-wide">
                  Guests
                </label>
                <input
                  type="number"
                  min={1}
                  max={50}
                  value={params.numPeople ?? ''}
                  onChange={(e) =>
                    updateParam('numPeople', e.target.value ? Number(e.target.value) : undefined)
                  }
                  placeholder="Any"
                  className="input-base"
                  aria-label="Number of guests"
                />
              </div>

              <div className="flex-1 flex items-end pb-0.5">
                <label className="flex items-center gap-3 cursor-pointer group">
                  <div className="relative">
                    <input
                      type="checkbox"
                      checked={params.petFriendly ?? false}
                      onChange={(e) => updateParam('petFriendly', e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-stone-200 rounded-full peer-checked:bg-forest-500 transition-colors" />
                    <div className="absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform peer-checked:translate-x-5" />
                  </div>
                  <span className="text-sm font-medium text-stone-700 group-hover:text-stone-900">
                    🐾 Pet-friendly
                  </span>
                </label>
              </div>
            </div>
          </div>
        )}

        {/* Error message */}
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
            {error}
          </div>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={isLoading || !params.arrivalDate || !params.departureDate}
          className="btn-primary w-full text-lg py-4 flex items-center justify-center gap-3 rounded-2xl"
        >
          {isLoading ? (
            <>
              <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Searching…
            </>
          ) : (
            <>
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              Find Available Campgrounds
            </>
          )}
        </button>
      </div>
    </form>
  );
}
