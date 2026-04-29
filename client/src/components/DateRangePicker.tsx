import React from 'react';

interface DateRangePickerProps {
  arrivalDate: string;
  departureDate: string;
  onArrivalChange: (date: string) => void;
  onDepartureChange: (date: string) => void;
  className?: string;
}

function todayStr(): string {
  return new Date().toISOString().split('T')[0];
}

function addDays(dateStr: string, days: number): string {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

function nightsBetween(arrival: string, departure: string): number {
  if (!arrival || !departure) return 0;
  const diff = new Date(departure).getTime() - new Date(arrival).getTime();
  return Math.max(0, Math.round(diff / (1000 * 60 * 60 * 24)));
}

export default function DateRangePicker({
  arrivalDate,
  departureDate,
  onArrivalChange,
  onDepartureChange,
  className = '',
}: DateRangePickerProps) {
  const today = todayStr();
  const minDeparture = arrivalDate ? addDays(arrivalDate, 1) : today;
  const nights = nightsBetween(arrivalDate, departureDate);

  function handleArrivalChange(e: React.ChangeEvent<HTMLInputElement>) {
    const newArrival = e.target.value;
    onArrivalChange(newArrival);
    // Auto-advance departure if it's before the new arrival
    if (departureDate && departureDate <= newArrival) {
      onDepartureChange(addDays(newArrival, 1));
    }
  }

  return (
    <div className={`flex flex-col sm:flex-row gap-3 ${className}`}>
      {/* Arrival */}
      <div className="flex-1">
        <label className="block text-sm font-semibold text-stone-600 mb-2 uppercase tracking-wide">
          Arrival
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
            <svg className="w-5 h-5 text-forest-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <input
            type="date"
            value={arrivalDate}
            min={today}
            onChange={handleArrivalChange}
            className="input-base pl-11 text-stone-900 font-medium cursor-pointer"
            aria-label="Arrival date"
          />
        </div>
      </div>

      {/* Arrow and nights badge */}
      <div className="hidden sm:flex flex-col items-center justify-end pb-1">
        <div className="flex flex-col items-center gap-1">
          {nights > 0 && (
            <span className="text-xs font-semibold text-forest-600 bg-forest-50 px-2 py-0.5 rounded-full whitespace-nowrap">
              {nights} {nights === 1 ? 'night' : 'nights'}
            </span>
          )}
          <svg className="w-5 h-5 text-stone-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </div>
      </div>

      {/* Departure */}
      <div className="flex-1">
        <label className="block text-sm font-semibold text-stone-600 mb-2 uppercase tracking-wide">
          Departure
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
            <svg className="w-5 h-5 text-forest-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <input
            type="date"
            value={departureDate}
            min={minDeparture}
            onChange={(e) => onDepartureChange(e.target.value)}
            disabled={!arrivalDate}
            className="input-base pl-11 text-stone-900 font-medium cursor-pointer disabled:bg-stone-50 disabled:text-stone-400"
            aria-label="Departure date"
          />
        </div>
      </div>

      {/* Mobile nights badge */}
      {nights > 0 && (
        <div className="sm:hidden text-center">
          <span className="text-sm font-semibold text-forest-600 bg-forest-50 px-3 py-1 rounded-full">
            {nights} {nights === 1 ? 'night' : 'nights'}
          </span>
        </div>
      )}
    </div>
  );
}
