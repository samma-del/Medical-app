import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useMemo,
  useRef,
  ReactNode,
} from 'react';

import { AppState } from 'react-native';

import { useTranslation } from 'react-i18next';

import { Doctor } from '../data/doctors';

import {
  fetchDoctors,
  mapDoctor,
  ServerDoctor,
} from '../api/doctors';

type DoctorsContextType = {
  doctors: Doctor[];

  loading: boolean;

  error: string | null;

  refreshDoctors: () => Promise<void>;

  getDoctorById: (
    id: number
  ) => Doctor | undefined;

  searchDoctors: (
    query: string
  ) => Doctor[];
};

const DoctorsContext =
  createContext<DoctorsContextType | undefined>(
    undefined
  );

export function DoctorsProvider({
  children,
}: {
  children: ReactNode;
}) {

  const { i18n } = useTranslation();

  const [serverDoctors, setServerDoctors] =
    useState<ServerDoctor[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState<string | null>(null);

  const isFetching = useRef(false);

  // Загрузка врачей с сервера
  const refreshDoctors = useCallback(async () => {

    if (isFetching.current) {
      return;
    }

    isFetching.current = true;

    try {

      setLoading(true);
      setError(null);

      console.log(
        '[DoctorsContext] Loading doctors...'
      );

      const data = await fetchDoctors();

      if (!Array.isArray(data)) {
        throw new Error(
          'Invalid doctors data'
        );
      }

      setServerDoctors(data);

      console.log(
        '[DoctorsContext] Doctors loaded:',
        data.length
      );

    } catch (err) {

      console.error(
        '[DoctorsContext] Loading error:',
        err
      );

      setError('serverConnectionError');

    } finally {

      isFetching.current = false;

      setLoading(false);

    }

  }, []);

  // Первая загрузка приложения
  useEffect(() => {

    void refreshDoctors();

  }, [refreshDoctors]);

  // Обновление при возвращении в приложение
  useEffect(() => {

    const subscription =
      AppState.addEventListener(
        'change',
        nextState => {

          if (nextState === 'active') {

            console.log(
              '[DoctorsContext] App is active'
            );

            void refreshDoctors();

          }

        }
      );

    return () => {
      subscription.remove();
    };

  }, [refreshDoctors]);

  // Определение выбранного языка
  const language =
    i18n.resolvedLanguage ||
    i18n.language ||
    'ru';

  // Преобразование данных PostgreSQL
  const doctors = useMemo(() => {

    return serverDoctors.map(
      item => mapDoctor(item, language)
    );

  }, [serverDoctors, language]);

  // Поиск врача по ID
  const getDoctorById = useCallback(
    (id: number) => {

      return doctors.find(
        item => item.id === Number(id)
      );

    },
    [doctors]
  );

  // Поиск врачей
  const searchDoctors = useCallback(
    (query: string) => {

      const value =
        query.trim().toLowerCase();

      if (!value) {
        return doctors;
      }

      return doctors.filter(doctor => {

        const fields = [
          doctor.name,
          doctor.specialty,
          doctor.clinic,
          doctor.city,
          doctor.address,
        ];

        return fields.some(field =>
          String(field ?? '')
            .toLowerCase()
            .includes(value)
        );

      });

    },
    [doctors]
  );

  const contextValue = useMemo(
    () => ({
      doctors,
      loading,
      error,
      refreshDoctors,
      getDoctorById,
      searchDoctors,
    }),
    [
      doctors,
      loading,
      error,
      refreshDoctors,
      getDoctorById,
      searchDoctors,
    ]
  );

  return (
    <DoctorsContext.Provider
      value={contextValue}
    >
      {children}
    </DoctorsContext.Provider>
  );
}

export function useDoctors() {

  const context = useContext(
    DoctorsContext
  );

  if (!context) {

    throw new Error(
      'DoctorsProvider is not connected'
    );

  }

  return context;

}