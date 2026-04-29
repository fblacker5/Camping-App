import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { SearchParams, SearchResponse, Campground, ResultsFilters } from '@campdate/shared';
import { searchCampgrounds } from '../hooks/useSearch';

interface SearchStore {
  // Search params
  params: Partial<SearchParams>;
  setParams: (params: Partial<SearchParams>) => void;
  updateParam: <K extends keyof SearchParams>(key: K, value: SearchParams[K]) => void;

  // Results
  results: SearchResponse | null;
  isLoading: boolean;
  error: string | null;
  search: () => Promise<void>;
  clearResults: () => void;

  // Filters applied to results
  filters: ResultsFilters;
  setFilters: (filters: Partial<ResultsFilters>) => void;

  // Favorites
  favorites: Campground[];
  toggleFavorite: (campground: Campground) => void;
  isFavorite: (id: string) => boolean;

  // Map / list view toggle
  mapVisible: boolean;
  setMapVisible: (v: boolean) => void;

  // Selected campground on map
  selectedCampgroundId: string | null;
  setSelectedCampgroundId: (id: string | null) => void;
}

export const useSearchStore = create<SearchStore>()(
  persist(
    (set, get) => ({
      params: {},
      setParams: (params) => set({ params }),
      updateParam: (key, value) =>
        set((state) => ({ params: { ...state.params, [key]: value } })),

      results: null,
      isLoading: false,
      error: null,

      search: async () => {
        const { params } = get();
        if (!params.arrivalDate || !params.departureDate) {
          set({ error: 'Please select arrival and departure dates.' });
          return;
        }
        set({ isLoading: true, error: null });
        try {
          const response = await searchCampgrounds(params as SearchParams);
          set({ results: response, isLoading: false });
        } catch (err) {
          const msg =
            err instanceof Error ? err.message : 'Search failed. Please try again.';
          set({ error: msg, isLoading: false });
        }
      },

      clearResults: () => set({ results: null, error: null }),

      filters: {
        sortBy: 'distance',
        siteTypes: [],
        amenities: [],
        petFriendly: false,
      },
      setFilters: (filters) =>
        set((state) => ({ filters: { ...state.filters, ...filters } })),

      favorites: [],
      toggleFavorite: (campground) =>
        set((state) => {
          const exists = state.favorites.some((f) => f.id === campground.id);
          return {
            favorites: exists
              ? state.favorites.filter((f) => f.id !== campground.id)
              : [...state.favorites, campground],
          };
        }),
      isFavorite: (id) => get().favorites.some((f) => f.id === id),

      mapVisible: true,
      setMapVisible: (v) => set({ mapVisible: v }),

      selectedCampgroundId: null,
      setSelectedCampgroundId: (id) => set({ selectedCampgroundId: id }),
    }),
    {
      name: 'campdate-search',
      partialize: (state) => ({
        favorites: state.favorites,
        params: state.params,
        filters: state.filters,
      }),
    }
  )
);
