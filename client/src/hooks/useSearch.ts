import axios from 'axios';
import { SearchParams, SearchResponse, CampgroundDetailResponse } from '@campdate/shared';

const api = axios.create({ baseURL: '/api' });

export async function searchCampgrounds(params: SearchParams): Promise<SearchResponse> {
  const { data } = await api.post<SearchResponse>('/search', params);
  return data;
}

export async function fetchCampgroundDetail(
  id: string,
  arrival?: string,
  departure?: string
): Promise<CampgroundDetailResponse> {
  const { data } = await api.get<CampgroundDetailResponse>(`/campgrounds/${id}`, {
    params: { arrival, departure },
  });
  return data;
}
