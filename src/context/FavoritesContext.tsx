
import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
  ReactNode,
} from 'react';

import { Doctor } from '../data/doctors';

import { useAuth } from './AuthContext';

import { useDoctors } from './DoctorsContext';

import {
  fetchFavorites,
  addFavorite,
  removeFavorite,
} from '../api/favorites';

// TYPES

type FavoritesContextType = {
  favoriteIds: number[];

  favoriteDoctors: Doctor[];

  loading: boolean;

  error: string | null;

  toggleFavorite: (id: number) => Promise<void>;

  isFavorite: (id: number) => boolean;

  clearFavorites: () => Promise<void>;
};

// CONTEXT

const FavoritesContext =
  createContext<FavoritesContextType | undefined>(
    undefined
  );

// PROVIDER

export function FavoritesProvider({
  children,
}: {
  children: ReactNode;
}) {

  const { token } = useAuth();

  const { doctors } = useDoctors();

  const [favoriteIds, setFavoriteIds] =
    useState<number[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState<string | null>(null);

  const busy = useRef(false);

  const activeToken = useRef(token);

  activeToken.current = token;

  // LOAD FAVORITES FROM SERVER

  useEffect(() => {

    let active = true;

    setFavoriteIds([]);

    setError(null);

    if (!token) {

      setLoading(false);

      return;

    }

    const loadFavorites = async () => {

      try {

        setLoading(true);

        const data = await fetchFavorites(token);

        if (active) {

          setFavoriteIds(
            data.map(doctor => doctor.id)
          );

        }

      } catch (err) {

        console.error(
          'Favorites loading error:',
          err
        );

        if (active) {

          setError('favoritesLoadFailed');

        }

      } finally {

        if (active) {

          setLoading(false);

        }

      }

    };

    void loadFavorites();

    return () => {

      active = false;

    };

  }, [token]);

  // CHECK FAVORITE

  const isFavorite = (id: number): boolean => {

    return favoriteIds.includes(id);

  };

  // ADD OR REMOVE FAVORITE

  const toggleFavorite = async (
    id: number
  ): Promise<void> => {

    if (!token) {

      console.warn('Authorization required');

      setError('loginFailed');

      return;

    }

    if (busy.current || loading) {

      return;

    }

    busy.current = true;

    setError(null);

    try {

      console.log('Favorite doctor ID:', id);

      const exists = favoriteIds.includes(id);

      if (exists) {

        await removeFavorite(token, id);

        if (activeToken.current === token) {

          setFavoriteIds(previous =>
            previous.filter(item => item !== id)
          );

        }

        console.log('Favorite removed:', id);

      } else {

        await addFavorite(token, id);

        if (activeToken.current === token) {

          setFavoriteIds(previous =>
            previous.includes(id)
              ? previous
              : [...previous, id]
          );

        }

        console.log('Favorite added:', id);

      }

    } catch (err) {

      console.error(
        'Favorite update error:',
        err
      );

      if (activeToken.current === token) {

        setError('favoritesUpdateFailed');

      }

    } finally {

      busy.current = false;

    }

  };

  // CLEAR FAVORITES

  const clearFavorites = async (): Promise<void> => {

    if (!token || busy.current || loading) {

      return;

    }

    busy.current = true;

    setError(null);

    try {

      for (const id of favoriteIds) {

        if (activeToken.current !== token) {
          break;
        }

        await removeFavorite(token, id);

        if (activeToken.current === token) {

          setFavoriteIds(previous =>
            previous.filter(item => item !== id)
          );

        }

      }

    } catch (err) {

      console.error(
        'Clear favorites error:',
        err
      );

      if (activeToken.current === token) {

        setError('favoritesUpdateFailed');

      }

    } finally {

      busy.current = false;

    }

  };

  // FAVORITE DOCTORS

  const favoriteDoctors = doctors.filter(
    doctor => favoriteIds.includes(doctor.id)
  );

  // RETURN PROVIDER

  return (
    <FavoritesContext.Provider
      value={{
        favoriteIds,
        favoriteDoctors,
        loading,
        error,
        toggleFavorite,
        isFavorite,
        clearFavorites,
      }}
    >
      {children}
    </FavoritesContext.Provider>
  );
}

// HOOK

export function useFavorites() {

  const context = useContext(FavoritesContext);

  if (!context) {

    throw new Error(
      'FavoritesProvider is not connected'
    );

  }

  return context;
}
