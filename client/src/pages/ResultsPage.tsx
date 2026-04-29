import { useEffect, useMemo, useState, lazy, Suspense } from 'react';
import { useNavigate } from 'react-router-dom';
import { Campground } from '@campdate/shared';
import { useSearchStore } from '../store/searchStore';
import CampgroundCard from '../components/CampgroundCard';
import FilterSidebar from '../components/FilterSidebar';
import { ResultsPageSkeleton } from '../components/LoadingSkeleton';
import ErrorState, { NoResultsState } from '../components/ErrorState';

const CampgroundMap = lazy(() => import('../components/CampgroundMap'));

function formatDateRange(arrival: string, departure: string): string {
  if (!arrival || !departure) return '';
  const fmt = (d: string) =>
    new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  return `${fmt(arrival)} – ${fmt(departure)}`;
}

export default function ResultsPage() {
  const navigate = useNavigate();
  const {
    results,
    isLoading,
    error,
    params,
    filters,
    search,
    mapVisible,
    setMapVisible,
    selectedCampgroundId,
    setSelectedCampgroundId,
  } = useSearchStore();

  const [mobileView, setMobileView] = useState<'list' | 'map'>('list');

  // Re-search if results are stale (e.g. navigated back)
  useEffect(() => {
    if (!results && !isLoading && params.arrivalDate && params.departureDate) {
      search();
    }
  }, []);

  const filteredCampgrounds = useMemo<Campground[]>(() => {
    if (!results) return [];
    let list = [...results.campgrounds];

    if (filters.siteTypes.length > 0) {
      list = list.filter((c) => c.siteTypes.some((t) => filters.siteTypes.includes(t)));
    }
    if (filters.amenities.length > 0) {
      list = list.filter((c) => filters.amenities.every((a) => c.amenities.includes(a)));
    }
    if (filters.petFriendly) {
      list = list.filter((c) => c.availableSites.some((s) => s.isPetFriendly));
    }

    list.sort((a, b) => {
      if (filters.sortBy === 'price') {
        return (a.avgNightlyRate ?? Infinity) - (b.avgNightlyRate ?? Infinity);
      }
      if (filters.sortBy === 'rating') {
        return (b.rating ?? 0) - (a.rating ?? 0);
      }
      return (a.distanceMiles ?? Infinity) - (b.distanceMiles ?? Infinity);
    });

    return list;
  }, [results, filters]);

  return (
    <div className="min-h-screen bg-stone-50 flex flex-col">
      {/* Sticky header */}
      <header className="bg-white border-b border-stone-200 sticky top-0 z-30 shadow-sm">
        <div className="max-w-screen-xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
          {/* Back + brand */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/')}
              className="flex items-center gap-1.5 text-stone-600 hover:text-stone-900 transition-colors"
              aria-label="Back to search"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              <span className="hidden sm:inline text-sm font-medium">Back</span>
            </button>
            <span className="text-xl font-bold text-forest-700">⛺ CampDate</span>
          </div>

          {/* Search summary */}
          <div className="flex-1 hidden md:block text-center">
            {params.arrivalDate && params.departureDate && (
              <p className="text-sm text-stone-600">
                <span className="font-semibold text-stone-900">
                  {formatDateRange(params.arrivalDate, params.departureDate)}
                </span>
                {params.state && (
                  <span className="ml-2 text-stone-500">· {params.state}</span>
                )}
                {!isLoading && results && (
                  <span className="ml-2 text-forest-600 font-medium">
                    · {filteredCampgrounds.length} available
                  </span>
                )}
              </p>
            )}
          </div>

          {/* View toggle (desktop) */}
          <div className="hidden lg:flex items-center gap-2">
            <button
              onClick={() => setMapVisible(!mapVisible)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium border transition-colors ${
                mapVisible
                  ? 'bg-forest-50 border-forest-300 text-forest-700'
                  : 'bg-white border-stone-200 text-stone-600 hover:bg-stone-50'
              }`}
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
              </svg>
              Map
            </button>
          </div>

          {/* Mobile view toggle */}
          <div className="flex lg:hidden border border-stone-200 rounded-lg overflow-hidden">
            <button
              onClick={() => setMobileView('list')}
              className={`px-3 py-1.5 text-sm font-medium transition-colors ${
                mobileView === 'list' ? 'bg-forest-600 text-white' : 'bg-white text-stone-600'
              }`}
            >
              List
            </button>
            <button
              onClick={() => setMobileView('map')}
              className={`px-3 py-1.5 text-sm font-medium transition-colors ${
                mobileView === 'map' ? 'bg-forest-600 text-white' : 'bg-white text-stone-600'
              }`}
            >
              Map
            </button>
          </div>
        </div>
      </header>

      {/* Main content */}
      <div className="flex-1 max-w-screen-xl mx-auto w-full px-4 py-6">
        {isLoading ? (
          <div className="flex gap-6">
            <div className="hidden lg:block w-64 shrink-0">
              <div className="skeleton h-96 rounded-2xl" />
            </div>
            <div className="flex-1">
              <ResultsPageSkeleton />
            </div>
          </div>
        ) : error ? (
          <ErrorState
            message={error}
            onRetry={() => search()}
          />
        ) : !results ? (
          <NoResultsState onBack={() => navigate('/')} />
        ) : filteredCampgrounds.length === 0 ? (
          <NoResultsState onBack={() => navigate('/')} />
        ) : (
          <div className="flex gap-6">
            {/* Filter sidebar (desktop) */}
            <div className="hidden lg:block">
              <FilterSidebar />
            </div>

            {/* List + Map split */}
            <div className="flex-1 flex gap-4 min-w-0">
              {/* List */}
              <div
                className={`flex-1 min-w-0 ${
                  mobileView === 'map' ? 'hidden lg:block' : 'block'
                }`}
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-2 gap-4">
                  {filteredCampgrounds.map((cg) => (
                    <CampgroundCard
                      key={cg.id}
                      campground={cg}
                      isSelected={selectedCampgroundId === cg.id}
                      onHover={setSelectedCampgroundId}
                    />
                  ))}
                </div>
              </div>

              {/* Map (desktop sticky, mobile toggle) */}
              {(mapVisible || mobileView === 'map') && (
                <div
                  className={`${
                    mobileView === 'map' ? 'block w-full' : 'hidden lg:block'
                  } lg:w-[420px] xl:w-[500px] shrink-0`}
                >
                  <div className="sticky top-20 h-[calc(100vh-6rem)]">
                    <Suspense fallback={<div className="skeleton h-full rounded-2xl" />}>
                      <CampgroundMap campgrounds={filteredCampgrounds} />
                    </Suspense>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
