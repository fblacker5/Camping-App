// Search parameters submitted by the user
export interface SearchParams {
  arrivalDate: string;   // ISO date string YYYY-MM-DD
  departureDate: string; // ISO date string YYYY-MM-DD
  state?: string;        // 2-letter state code e.g. "CA"
  zipCode?: string;
  radiusMiles?: number;
  numPeople?: number;
  siteType?: SiteType[];
  amenities?: Amenity[];
  petFriendly?: boolean;
}

export type SiteType = 'tent' | 'rv' | 'cabin' | 'group';

export type Amenity =
  | 'hookups'
  | 'water'
  | 'showers'
  | 'restrooms'
  | 'fire_ring'
  | 'picnic_table'
  | 'dump_station';

// A campground returned from the API
export interface Campground {
  id: string;
  facilityId: string;
  name: string;
  description: string;
  lat: number;
  lng: number;
  state: string;
  city: string;
  distanceMiles?: number;
  phone?: string;
  email?: string;
  reservationUrl: string;
  images: CampgroundImage[];
  amenities: Amenity[];
  siteTypes: SiteType[];
  avgNightlyRate?: number;
  rating?: number;
  totalReviews?: number;
  availableSites: AvailableSite[];
  campgroundUrl?: string;
}

export interface CampgroundImage {
  url: string;
  title?: string;
  altText?: string;
  isPreview: boolean;
}

// An individual campsite that is available for the requested dates
export interface AvailableSite {
  siteId: string;
  siteName: string;
  loop?: string;
  siteType: SiteType;
  maxPeople?: number;
  nightlyRate?: number;
  amenities: Amenity[];
  isPetFriendly: boolean;
  hasHookups: boolean;
  availableDates: string[]; // ISO date strings
}

// Server response shape for search
export interface SearchResponse {
  campgrounds: Campground[];
  totalResults: number;
  searchParams: SearchParams;
  fetchedAt: string;
}

// Server response shape for detail
export interface CampgroundDetailResponse {
  campground: Campground;
  availabilityCalendar: AvailabilityMonth[];
  fetchedAt: string;
}

export interface AvailabilityMonth {
  year: number;
  month: number; // 1-12
  days: AvailabilityDay[];
}

export interface AvailabilityDay {
  date: string; // ISO date YYYY-MM-DD
  availableCount: number;
  totalCount: number;
}

// Recreation.gov raw API types
export interface RIDBFacility {
  FacilityID: string;
  FacilityName: string;
  FacilityDescription: string;
  FacilityLatitude: number;
  FacilityLongitude: number;
  FacilityPhone: string;
  FacilityEmail: string;
  FacilityReservationURL: string;
  FacilityUseFeeDescription?: string;
  FacilityDirections?: string;
  GEOJSON?: {
    TYPE: string;
    COORDINATES: number[];
  };
  MEDIA?: RIDBMedia[];
  FACILITYADDRESS?: RIDBFacilityAddress[];
  FACILITYACTIVITY?: RIDBActivity[];
}

export interface RIDBMedia {
  MediaID: string;
  EntityID: string;
  Title: string;
  URL: string;
  Description: string;
  IsPrimary: boolean;
  IsPreview: boolean;
}

export interface RIDBFacilityAddress {
  FacilityAddressID: string;
  FacilityID: string;
  FacilityAddressType: string;
  City: string;
  PostalCode: string;
  AddressStateCode: string;
  CountryCode: string;
}

export interface RIDBActivity {
  ActivityID: string;
  ActivityName: string;
}

export interface RIDBCampsiteAttributes {
  AttributeName: string;
  AttributeValue: string;
}

export interface RIDBCampsite {
  CampsiteID: string;
  FacilityID: string;
  CampsiteName: string;
  CampsiteType: string;
  Loop: string;
  TypeOfUse: string;
  ATTRIBUTES?: RIDBCampsiteAttributes[];
}

export interface RecGovAvailability {
  campsites: Record<string, RecGovCampsiteAvailability>;
}

export interface RecGovCampsiteAvailability {
  campsite_id: string;
  campsite_type: string;
  loop: string;
  min_num_people: number;
  max_num_people: number;
  quantities?: Record<string, number>;
  availabilities: Record<string, string>; // date -> status
  site: string;
  type_of_use: string;
}

// Filter/sort options for results page
export interface ResultsFilters {
  sortBy: 'distance' | 'price' | 'rating';
  siteTypes: SiteType[];
  amenities: Amenity[];
  petFriendly: boolean;
  maxPrice?: number;
}

export interface ApiError {
  message: string;
  code: string;
  statusCode: number;
}
