
import { apiRequest } from './client';

import { ServerDoctor } from './doctors';

type FavoritesResponse = {
  success: boolean;
  favorites: ServerDoctor[];
};

type ActionResponse = {
  success: boolean;
  message: string;
};

export async function fetchFavorites(
  token: string
): Promise<ServerDoctor[]> {

  const response =
    await apiRequest<FavoritesResponse>(
      '/favorites',
      {
        method: 'GET',
        token,
      }
    );

  return response.favorites;
}

export function addFavorite(
  token: string,
  doctorId: number
) {

  return apiRequest<ActionResponse>(
    `/favorites/${doctorId}`,
    {
      method: 'POST',
      token,
    }
  );
}

export function removeFavorite(
  token: string,
  doctorId: number
) {

  return apiRequest<ActionResponse>(
    `/favorites/${doctorId}`,
    {
      method: 'DELETE',
      token,
    }
  );
}
