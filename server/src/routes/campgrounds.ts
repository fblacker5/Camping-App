import { Router, Request, Response, NextFunction } from 'express';
import { CampgroundDetailResponse, AvailabilityMonth, AvailabilityDay } from '@campdate/shared';
import {
  getFacilityById,
  getCampsitesForFacility,
  getAvailability,
  mapAvailabilityToSites,
  facilityToCampground,
} from '../services/recreationGovApi';

const router = Router();

// GET /api/campgrounds/:id?arrival=YYYY-MM-DD&departure=YYYY-MM-DD
router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { arrival, departure } = req.query as { arrival?: string; departure?: string };

    const facility = await getFacilityById(id);
    if (!facility) {
      res.status(404).json({ message: 'Campground not found', code: 'NOT_FOUND', statusCode: 404 });
      return;
    }

    const campsites = await getCampsitesForFacility(id);

    let availableSites: import('@campdate/shared').AvailableSite[] = [];
    let availabilityCalendar: AvailabilityMonth[] = [];

    if (arrival && departure) {
      const avail = await getAvailability(id, new Date(arrival), new Date(departure));
      if (avail) {
        availableSites = mapAvailabilityToSites(avail, campsites, arrival, departure);
        availabilityCalendar = buildCalendar(avail);
      }
    }

    const campground = facilityToCampground(facility, availableSites);

    const response: CampgroundDetailResponse = {
      campground,
      availabilityCalendar,
      fetchedAt: new Date().toISOString(),
    };

    res.json(response);
  } catch (err) {
    next(err);
  }
});

function buildCalendar(avail: { campsites: Record<string, { availabilities: Record<string, string> }> }): AvailabilityMonth[] {
  const dateMap = new Map<string, { available: number; total: number }>();

  for (const site of Object.values(avail.campsites)) {
    for (const [dateStr, status] of Object.entries(site.availabilities)) {
      const date = dateStr.split('T')[0];
      const existing = dateMap.get(date) ?? { available: 0, total: 0 };
      existing.total++;
      if (status === 'Available') existing.available++;
      dateMap.set(date, existing);
    }
  }

  const monthMap = new Map<string, AvailabilityDay[]>();

  for (const [date, counts] of dateMap.entries()) {
    const d = new Date(date);
    const key = `${d.getFullYear()}-${d.getMonth() + 1}`;
    const days = monthMap.get(key) ?? [];
    days.push({ date, availableCount: counts.available, totalCount: counts.total });
    monthMap.set(key, days);
  }

  return Array.from(monthMap.entries()).map(([key, days]) => {
    const [year, month] = key.split('-').map(Number);
    return { year, month, days: days.sort((a, b) => a.date.localeCompare(b.date)) };
  });
}

export default router;
