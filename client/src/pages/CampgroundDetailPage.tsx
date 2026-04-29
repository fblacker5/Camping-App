import { useEffect, useState } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { CampgroundDetailResponse, AvailableSite } from '@campdate/shared';
import { fetchCampgroundDetail } from '../hooks/useSearch';
import { useSearchStore } from '../store/searchStore';
import { AmenityTag, SiteTypeTag } from '../components/AmenityTag';
import { DetailPageSkeleton } from '../components/LoadingSkeleton';
import ErrorState from '../components/ErrorState';

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-US', {
    weekday: 'short', month: 'short', day: 'numeric', year: 'numeric',
  });
}

function nightsBetween(arrival: string, departure: string): number {
  const diff = new Date(departure).getTime() - new Date(arrival).getTime();
  return Math.max(0, Math.round(diff / (1000 * 60 * 60 * 24)));
}

function AvailabilityCalendarGrid({
  detail,
  arrivalDate,
  departureDate,
}: {
  detail: CampgroundDetailResponse;
  arrivalDate: string;
  departureDate: string;
}) {
  const { availabilityCalendar } = detail;

  if (availabilityCalendar.length === 0) {
    return <p className="text-sm text-stone-500">No calendar data available.</p>;
  }

  return (
    <div className="space-y-6">
      {availabilityCalendar.slice(0, 2).map((month) => {
        const monthName = new Date(month.year, month.month - 1).toLocaleDateString('en-US', {
          month: 'long', year: 'numeric',
        });
        return (
          <div key={`${month.year}-${month.month}`}>
            <h4 className="text-sm font-semibold text-stone-700 mb-2">{monthName}</h4>
            <div className="grid grid-cols-7 gap-1 text-xs text-center">
              {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
                <div key={d} className="font-semibold text-stone-400 py-1">{d}</div>
              ))}
              {/* Offset for first day */}
              {Array.from({
                length: new Date(month.year, month.month - 1, 1).getDay(),
              }).map((_, i) => (
                <div key={`empty-${i}`} />
              ))}
              {month.days.map((day) => {
                const isRequested = day.date >= arrivalDate && day.date < departureDate;
                const hasAvailability = day.availableCount > 0;
                return (
                  <div
                    key={day.date}
                    className={`py-1.5 rounded font-medium ${
                      isRequested
                        ? hasAvailability
                          ? 'bg-forest-500 text-white'
                          : 'bg-red-100 text-red-600'
                        : hasAvailability
                        ? 'bg-forest-50 text-forest-700'
                        : 'text-stone-300'
                    }`}
                    title={`${day.date}: ${day.availableCount}/${day.totalCount} available`}
                  >
                    {new Date(day.date).getDate()}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function SiteCard({ site }: { site: AvailableSite }) {
  return (
    <div className="bg-stone-50 rounded-xl p-4 border border-stone-100">
      <div className="flex items-start justify-between gap-2 mb-2">
        <div>
          <p className="font-semibold text-stone-900 text-sm">Site {site.siteName}</p>
          {site.loop && <p className="text-xs text-stone-500">Loop: {site.loop}</p>}
        </div>
        <SiteTypeTag siteType={site.siteType} size="md" />
      </div>

      <div className="flex flex-wrap gap-1.5 mb-3">
        {site.amenities.map((a) => <AmenityTag key={a} amenity={a} />)}
        {site.isPetFriendly && (
          <span className="tag bg-amber-50 text-amber-700">🐾 Pets OK</span>
        )}
        {site.hasHookups && (
          <span className="tag bg-blue-50 text-blue-700">⚡ Hookups</span>
        )}
        {site.maxPeople && (
          <span className="tag bg-stone-100 text-stone-700">👤 Up to {site.maxPeople}</span>
        )}
      </div>

      {site.nightlyRate != null && (
        <p className="text-sm font-bold text-stone-900">
          ${site.nightlyRate}<span className="font-normal text-stone-500 text-xs">/night</span>
        </p>
      )}
    </div>
  );
}

export default function CampgroundDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const arrival = searchParams.get('arrival') ?? '';
  const departure = searchParams.get('departure') ?? '';
  const { toggleFavorite, isFavorite } = useSearchStore();

  const [detail, setDetail] = useState<CampgroundDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setError(null);
    fetchCampgroundDetail(id, arrival || undefined, departure || undefined)
      .then((data) => { setDetail(data); setLoading(false); })
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Failed to load campground.');
        setLoading(false);
      });
  }, [id, arrival, departure]);

  if (loading) return <DetailPageSkeleton />;
  if (error || !detail) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center">
        <ErrorState message={error ?? 'Campground not found.'} />
      </div>
    );
  }

  const { campground } = detail;
  const nights = arrival && departure ? nightsBetween(arrival, departure) : 0;
  const favorite = isFavorite(campground.id);

  return (
    <div className="min-h-screen bg-stone-50">
      {/* Sticky nav */}
      <nav className="bg-white border-b border-stone-200 sticky top-0 z-30 shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              to="/results"
              className="flex items-center gap-1.5 text-stone-600 hover:text-stone-900 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              <span className="hidden sm:inline text-sm font-medium">Back to results</span>
            </Link>
            <span className="text-xl font-bold text-forest-700">⛺ CampDate</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => toggleFavorite(campground)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-stone-200 text-sm font-medium text-stone-600 hover:bg-stone-50 transition-colors"
            >
              <span>{favorite ? '❤️' : '🤍'}</span>
              <span className="hidden sm:inline">{favorite ? 'Saved' : 'Save'}</span>
            </button>

            <a
              href={campground.reservationUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary text-sm px-4 py-2 rounded-xl"
            >
              Book on Recreation.gov ↗
            </a>
          </div>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-4 py-8 space-y-8">
        {/* Image gallery */}
        {campground.images.length > 0 && (
          <div className="space-y-2">
            <div className="h-72 sm:h-96 rounded-2xl overflow-hidden bg-stone-100">
              <img
                src={campground.images[activeImageIndex]?.url}
                alt={campground.images[activeImageIndex]?.altText || campground.name}
                className="w-full h-full object-cover"
              />
            </div>
            {campground.images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {campground.images.slice(0, 8).map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImageIndex(i)}
                    className={`shrink-0 w-16 h-12 rounded-lg overflow-hidden border-2 transition-colors ${
                      i === activeImageIndex ? 'border-forest-500' : 'border-transparent'
                    }`}
                  >
                    <img src={img.url} alt={img.altText || ''} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Header */}
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-stone-900 mb-2">{campground.name}</h1>
          <p className="text-stone-500 text-sm flex items-center gap-1.5">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            {campground.city}{campground.city && campground.state ? ', ' : ''}{campground.state}
          </p>
        </div>

        {/* Stay summary */}
        {arrival && departure && (
          <div className="bg-forest-50 border border-forest-200 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-sm text-forest-700 font-semibold mb-1">Your stay</p>
              <p className="text-stone-800 font-medium">
                {formatDate(arrival)} → {formatDate(departure)}
              </p>
              <p className="text-sm text-stone-500 mt-0.5">
                {nights} {nights === 1 ? 'night' : 'nights'} ·{' '}
                {campground.availableSites.length} site{campground.availableSites.length !== 1 ? 's' : ''} available
                {campground.avgNightlyRate != null && ` · avg $${campground.avgNightlyRate}/night`}
              </p>
            </div>
            <a
              href={campground.reservationUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary shrink-0 flex items-center gap-2"
            >
              Book Now ↗
            </a>
          </div>
        )}

        {/* Site types + amenities */}
        <div className="card p-5 space-y-4">
          <h2 className="text-lg font-semibold text-stone-900">Site Types &amp; Amenities</h2>
          <div className="flex flex-wrap gap-2">
            {campground.siteTypes.map((t) => <SiteTypeTag key={t} siteType={t} size="md" />)}
            {campground.amenities.map((a) => <AmenityTag key={a} amenity={a} size="md" />)}
          </div>
        </div>

        {/* About */}
        {campground.description && (
          <div className="card p-5">
            <h2 className="text-lg font-semibold text-stone-900 mb-3">About</h2>
            <p className="text-stone-600 leading-relaxed text-sm">{campground.description}</p>
          </div>
        )}

        {/* Available sites */}
        {campground.availableSites.length > 0 && (
          <div>
            <h2 className="text-lg font-semibold text-stone-900 mb-4">
              Available Sites ({campground.availableSites.length})
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {campground.availableSites.map((site) => (
                <SiteCard key={site.siteId} site={site} />
              ))}
            </div>
          </div>
        )}

        {/* Availability calendar */}
        {arrival && departure && detail.availabilityCalendar.length > 0 && (
          <div className="card p-5">
            <h2 className="text-lg font-semibold text-stone-900 mb-4">Availability Calendar</h2>
            <div className="flex gap-3 text-xs mb-4 flex-wrap">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-forest-500 inline-block" /> Your dates (available)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-red-100 inline-block" /> Your dates (unavailable)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-forest-50 inline-block border border-forest-200" /> Other available dates
              </span>
            </div>
            <AvailabilityCalendarGrid
              detail={detail}
              arrivalDate={arrival}
              departureDate={departure}
            />
          </div>
        )}

        {/* Contact */}
        {(campground.phone || campground.email) && (
          <div className="card p-5">
            <h2 className="text-lg font-semibold text-stone-900 mb-3">Contact</h2>
            <div className="space-y-2 text-sm text-stone-600">
              {campground.phone && (
                <p>📞 <a href={`tel:${campground.phone}`} className="hover:underline">{campground.phone}</a></p>
              )}
              {campground.email && (
                <p>✉️ <a href={`mailto:${campground.email}`} className="hover:underline">{campground.email}</a></p>
              )}
            </div>
          </div>
        )}

        {/* Book CTA bottom */}
        <div className="text-center py-4">
          <a
            href={campground.reservationUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary text-lg px-10 py-4 inline-flex items-center gap-3 rounded-2xl"
          >
            Book on Recreation.gov ↗
          </a>
          <p className="text-xs text-stone-400 mt-2">You'll be taken to Recreation.gov to complete your reservation.</p>
        </div>
      </main>
    </div>
  );
}
