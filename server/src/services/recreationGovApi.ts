import axios, { AxiosInstance } from 'axios';
import {
  RIDBFacility,
  RIDBCampsite,
  RecGovAvailability,
  Campground,
  AvailableSite,
  CampgroundImage,
  Amenity,
  SiteType,
  SearchParams,
} from '@campdate/shared';
import { getFromCache, setInCache, buildCacheKey } from './cache';

const RIDB_BASE = 'https://ridb.recreation.gov/api/v1';
const AVAIL_BASE = 'https://www.recreation.gov/api/camps/availability/campground';

function createRidbClient(): AxiosInstance {
  return axios.create({
    baseURL: RIDB_BASE,
    headers: {
      apikey: process.env.RECREATION_GOV_API_KEY || '',
      Accept: 'application/json',
    },
    timeout: 15000,
  });
}

function createAvailClient(): AxiosInstance {
  return axios.create({
    baseURL: AVAIL_BASE,
    headers: {
      Accept: 'application/json',
    },
    timeout: 15000,
  });
}

const ridb = createRidbClient();
const availClient = createAvailClient();

// ─── Facility search ───────────────────────────────────────────────────────────

export async function searchFacilitiesByState(
  state: string,
  limit = 50,
  offset = 0
): Promise<RIDBFacility[]> {
  const cacheKey = buildCacheKey('facilities', state, limit, offset);
  const cached = getFromCache<RIDBFacility[]>(cacheKey);
  if (cached) return cached;

  const resp = await ridb.get('/facilities', {
    params: {
      state,
      activity: 'CAMPING',
      limit,
      offset,
      lastupdated: '01-01-2000',
      full: true,
    },
  });

  const facilities: RIDBFacility[] = resp.data?.RECDATA ?? [];
  setInCache(cacheKey, facilities);
  return facilities;
}

export async function getFacilityById(facilityId: string): Promise<RIDBFacility | null> {
  const cacheKey = buildCacheKey('facility', facilityId);
  const cached = getFromCache<RIDBFacility>(cacheKey);
  if (cached) return cached;

  try {
    const resp = await ridb.get(`/facilities/${facilityId}`, { params: { full: true } });
    const facility: RIDBFacility = resp.data;
    setInCache(cacheKey, facility);
    return facility;
  } catch {
    return null;
  }
}

export async function getCampsitesForFacility(facilityId: string): Promise<RIDBCampsite[]> {
  const cacheKey = buildCacheKey('campsites', facilityId);
  const cached = getFromCache<RIDBCampsite[]>(cacheKey);
  if (cached) return cached;

  try {
    const resp = await ridb.get(`/facilities/${facilityId}/campsites`, {
      params: { limit: 500, full: true },
    });
    const sites: RIDBCampsite[] = resp.data?.RECDATA ?? [];
    setInCache(cacheKey, sites);
    return sites;
  } catch {
    return [];
  }
}

// ─── Availability ──────────────────────────────────────────────────────────────

export async function getAvailability(
  facilityId: string,
  startDate: Date,
  endDate: Date
): Promise<RecGovAvailability | null> {
  const start = formatAvailDate(startDate);
  const end = formatAvailDate(endDate);
  const cacheKey = buildCacheKey('avail', facilityId, start, end);
  const cached = getFromCache<RecGovAvailability>(cacheKey);
  if (cached) return cached;

  try {
    const resp = await availClient.get(`/${facilityId}/month`, {
      params: {
        start_date: `${start}T00:00:00.000Z`,
      },
    });
    const data: RecGovAvailability = resp.data;
    setInCache(cacheKey, data);
    return data;
  } catch {
    return null;
  }
}

function formatAvailDate(d: Date): string {
  return d.toISOString().split('T')[0];
}

// ─── Data transformation ───────────────────────────────────────────────────────

export function facilityToCampground(
  facility: RIDBFacility,
  availableSites: AvailableSite[] = []
): Campground {
  const address = facility.FACILITYADDRESS?.[0];
  const images = mapImages(facility.MEDIA ?? []);

  return {
    id: facility.FacilityID,
    facilityId: facility.FacilityID,
    name: facility.FacilityName,
    description: stripHtml(facility.FacilityDescription ?? ''),
    lat: facility.FacilityLatitude,
    lng: facility.FacilityLongitude,
    state: address?.AddressStateCode ?? '',
    city: address?.City ?? '',
    phone: facility.FacilityPhone,
    email: facility.FacilityEmail,
    reservationUrl:
      facility.FacilityReservationURL ||
      `https://www.recreation.gov/camping/campgrounds/${facility.FacilityID}`,
    images,
    amenities: detectAmenities(facility),
    siteTypes: detectSiteTypes(availableSites),
    avgNightlyRate: calcAvgRate(availableSites),
    availableSites,
    campgroundUrl: `https://www.recreation.gov/camping/campgrounds/${facility.FacilityID}`,
  };
}

export function mapAvailabilityToSites(
  avail: RecGovAvailability,
  campsites: RIDBCampsite[],
  arrivalDate: string,
  departureDate: string
): AvailableSite[] {
  if (!avail?.campsites) return [];

  const arrival = new Date(arrivalDate);
  const departure = new Date(departureDate);
  const requestedDates = getDatesBetween(arrival, departure);

  const siteMap = new Map(campsites.map((s) => [s.CampsiteID, s]));
  const available: AvailableSite[] = [];

  for (const [campsiteId, siteAvail] of Object.entries(avail.campsites)) {
    // A site is available if ALL nights of the requested stay are 'Available'
    const allNightsAvailable = requestedDates.every((date) => {
      const status = siteAvail.availabilities[`${date}T00:00:00Z`];
      return status === 'Available';
    });

    if (!allNightsAvailable) continue;

    const ridbSite = siteMap.get(campsiteId);
    const siteType = normalizeSiteType(siteAvail.campsite_type);
    const attrs = ridbSite?.ATTRIBUTES ?? [];

    available.push({
      siteId: campsiteId,
      siteName: siteAvail.site || ridbSite?.CampsiteName || campsiteId,
      loop: siteAvail.loop || ridbSite?.Loop,
      siteType,
      maxPeople: siteAvail.max_num_people,
      amenities: detectSiteAmenities(attrs),
      isPetFriendly: hasAttr(attrs, 'pets_allowed', 'yes'),
      hasHookups: hasAttr(attrs, 'hookups', 'yes') || hasAttr(attrs, 'electric', 'yes'),
      availableDates: requestedDates,
    });
  }

  return available;
}

// ─── Helpers ───────────────────────────────────────────────────────────────────

function getDatesBetween(start: Date, end: Date): string[] {
  const dates: string[] = [];
  const cur = new Date(start);
  while (cur < end) {
    dates.push(cur.toISOString().split('T')[0]);
    cur.setDate(cur.getDate() + 1);
  }
  return dates;
}

function normalizeSiteType(raw: string): SiteType {
  const t = (raw || '').toLowerCase();
  if (t.includes('rv') || t.includes('electric') || t.includes('hookup')) return 'rv';
  if (t.includes('cabin') || t.includes('shelter') || t.includes('yurt')) return 'cabin';
  if (t.includes('group')) return 'group';
  return 'tent';
}

function mapImages(media: RIDBFacility['MEDIA']): CampgroundImage[] {
  if (!media) return [];
  return media.map((m) => ({
    url: m.URL,
    title: m.Title,
    altText: m.Description,
    isPreview: m.IsPreview,
  }));
}

function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
}

function detectAmenities(facility: RIDBFacility): Amenity[] {
  const desc = (facility.FacilityDescription ?? '').toLowerCase();
  const amenities: Amenity[] = [];
  if (desc.includes('water') || desc.includes('drinking')) amenities.push('water');
  if (desc.includes('shower')) amenities.push('showers');
  if (desc.includes('restroom') || desc.includes('toilet')) amenities.push('restrooms');
  if (desc.includes('fire ring') || desc.includes('fire pit')) amenities.push('fire_ring');
  if (desc.includes('picnic')) amenities.push('picnic_table');
  if (desc.includes('dump station') || desc.includes('dump')) amenities.push('dump_station');
  if (desc.includes('electric') || desc.includes('hookup')) amenities.push('hookups');
  return amenities;
}

function detectSiteTypes(sites: AvailableSite[]): SiteType[] {
  const types = new Set(sites.map((s) => s.siteType));
  return Array.from(types);
}

function calcAvgRate(sites: AvailableSite[]): number | undefined {
  const rates = sites.map((s) => s.nightlyRate).filter((r): r is number => r !== undefined);
  if (rates.length === 0) return undefined;
  return Math.round(rates.reduce((a, b) => a + b, 0) / rates.length);
}

function detectSiteAmenities(
  attrs: Array<{ AttributeName: string; AttributeValue: string }>
): Amenity[] {
  const amenities: Amenity[] = [];
  for (const attr of attrs) {
    const name = attr.AttributeName.toLowerCase();
    const val = attr.AttributeValue.toLowerCase();
    if (name.includes('water') && val === 'yes') amenities.push('water');
    if (name.includes('hookup') || name.includes('electric')) amenities.push('hookups');
    if (name.includes('fire') && val !== 'no') amenities.push('fire_ring');
    if (name.includes('picnic') && val !== 'no') amenities.push('picnic_table');
    if (name.includes('shower') && val === 'yes') amenities.push('showers');
    if (name.includes('toilet') && val === 'yes') amenities.push('restrooms');
  }
  return [...new Set(amenities)];
}

function hasAttr(
  attrs: Array<{ AttributeName: string; AttributeValue: string }>,
  nameFragment: string,
  valueMatch: string
): boolean {
  return attrs.some(
    (a) =>
      a.AttributeName.toLowerCase().includes(nameFragment) &&
      a.AttributeValue.toLowerCase().includes(valueMatch)
  );
}

// ─── High-level search ─────────────────────────────────────────────────────────

export async function searchAvailableCampgrounds(params: SearchParams): Promise<Campground[]> {
  const state = params.state || 'CA';

  // Fetch facilities in batches — limit to first 100 to keep response time reasonable
  const [batch1, batch2] = await Promise.all([
    searchFacilitiesByState(state, 50, 0),
    searchFacilitiesByState(state, 50, 50),
  ]);
  const facilities = [...batch1, ...batch2].filter(
    (f) => f.FacilityLatitude && f.FacilityLongitude
  );

  const arrivalDate = new Date(params.arrivalDate);
  const departureDate = new Date(params.departureDate);

  // Check availability for each facility in parallel (max 20 concurrent)
  const BATCH_SIZE = 20;
  const results: Campground[] = [];

  for (let i = 0; i < facilities.length; i += BATCH_SIZE) {
    const batch = facilities.slice(i, i + BATCH_SIZE);
    const batchResults = await Promise.all(
      batch.map(async (facility) => {
        const [avail, campsites] = await Promise.all([
          getAvailability(facility.FacilityID, arrivalDate, departureDate),
          getCampsitesForFacility(facility.FacilityID),
        ]);

        if (!avail) return null;

        const availableSites = mapAvailabilityToSites(
          avail,
          campsites,
          params.arrivalDate,
          params.departureDate
        );

        if (availableSites.length === 0) return null;

        // Apply filters
        let filteredSites = availableSites;
        if (params.siteType && params.siteType.length > 0) {
          filteredSites = filteredSites.filter((s) => params.siteType!.includes(s.siteType));
        }
        if (params.petFriendly) {
          filteredSites = filteredSites.filter((s) => s.isPetFriendly);
        }
        if (filteredSites.length === 0) return null;

        return facilityToCampground(facility, filteredSites);
      })
    );

    results.push(...batchResults.filter((r): r is Campground => r !== null));
  }

  // Apply zip/radius filter if provided (simple distance filter)
  return results;
}
