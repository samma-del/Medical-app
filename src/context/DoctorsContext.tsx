
import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  ReactNode,
} from 'react';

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

  const refreshDoctors = useCallback(async () => {

    try {

      setLoading(true);

      setError(null);

      const data = await fetchDoctors();

      setServerDoctors(data);

    } catch {

      setError('serverConnectionError');

    } finally {

      setLoading(false);

    }

  }, []);

  useEffect(() => {

    void refreshDoctors();

  }, [refreshDoctors]);

  const doctors = serverDoctors.map(
    item => mapDoctor(
      item,
      i18n.resolvedLanguage || 'ru'
    )
  );

  const getDoctorById = (id: number) => {

    return doctors.find(
      item => item.id === id
    );

  };

  const searchDoctors = (query: string) => {

    const value =
      query.trim().toLowerCase();

    return doctors.filter(doctor =>

      doctor.name.toLowerCase().includes(value) ||

      doctor.specialty.toLowerCase().includes(value) ||

      doctor.clinic.toLowerCase().includes(value) ||

      doctor.city.toLowerCase().includes(value)

    );

  };

  return (
    <DoctorsContext.Provider
      value={{
        doctors,
        loading,
        error,
        refreshDoctors,
        getDoctorById,
        searchDoctors,
      }}
    >
      {children}
    </DoctorsContext.Provider>
  );
}

export function useDoctors() {

  const context = useContext(DoctorsContext);

  if (!context) {
    throw new Error(
      'DoctorsProvider is not connected'
    );
  }

  return context;
}
