import {
  apiRequest,
  resolveImageUrl,
} from './client';

import { Doctor } from '../data/doctors';

export type ServerDoctor = {
  id: number;
  full_name: string;
  gender: 'male' | 'female' | null;
  experience: number;
  rating: string | number | null;
  review_count: number;
  price: string | number | null;
  image_url: string | null;

  specialty_kk: string;
  specialty_ru: string;
  specialty_en: string;

  clinic: string;
  city: string;
  address: string | null;
};

export type DoctorSchedule = {
  id: number;
  doctor_id: number;
  appointment_date: string;
  start_time: string;
  end_time: string;
  is_available: boolean;
};

type DoctorsResponse = {
  success: boolean;
  count: number;
  doctors: ServerDoctor[];
};

type SchedulesResponse = {
  success: boolean;
  count: number;
  schedules: DoctorSchedule[];
};

// Безопасное преобразование чисел
function toNullableNumber(
  value: string | number | null
): number | null {
  if (
    value === null ||
    value === undefined ||
    value === ''
  ) {
    return null;
  }

  const number = Number(value);

  return Number.isFinite(number)
    ? number
    : null;
}

// Преобразование данных врача
export function mapDoctor(
  item: ServerDoctor,
  language: string
): Doctor {

  const lang = language
    .toLowerCase()
    .split('-')[0];

  const specialty =
    lang === 'kk'
      ? item.specialty_kk
      : lang === 'en'
      ? item.specialty_en
      : item.specialty_ru;

  return {
    id: Number(item.id),

    name: item.full_name,

    specialty:
      specialty ||
      item.specialty_ru ||
      item.specialty_en ||
      '',

    gender:
      item.gender === 'female'
        ? 'female'
        : 'male',

    experience:
      toNullableNumber(item.experience) ?? 0,

    rating:
      toNullableNumber(item.rating),

    reviews:
      toNullableNumber(item.review_count) ?? 0,

    price:
      toNullableNumber(item.price),

    clinic: item.clinic || '',

    city: item.city || '',

    address: item.address || '',

    image: resolveImageUrl(item.image_url),
  };
}

// Получение списка врачей
export async function fetchDoctors(
  search = '',
  gender = ''
): Promise<ServerDoctor[]> {

  const params: string[] = [];

  if (search.trim()) {
    params.push(
      `search=${encodeURIComponent(search.trim())}`
    );
  }

  if (
    gender === 'male' ||
    gender === 'female'
  ) {
    params.push(
      `gender=${encodeURIComponent(gender)}`
    );
  }

  const query = params.length
    ? `?${params.join('&')}`
    : '';

  console.log('[Doctors] Loading doctors...');

  const response =
    await apiRequest<DoctorsResponse>(
      `/doctors${query}`
    );

  if (
    !response.success ||
    !Array.isArray(response.doctors)
  ) {
    throw new Error(
      'Invalid doctors response'
    );
  }

  console.log(
    '[Doctors] Loaded:',
    response.doctors.length
  );

  return response.doctors;
}

// Получение одного врача
export async function fetchDoctor(
  id: number
): Promise<ServerDoctor> {

  const response = await apiRequest<{
    success: boolean;
    doctor: ServerDoctor;
  }>(`/doctors/${id}`);

  if (!response.success || !response.doctor) {
    throw new Error('Doctor not found');
  }

  return response.doctor;
}

// Получение расписания врача
export async function fetchDoctorSchedules(
  id: number
): Promise<DoctorSchedule[]> {

  const response =
    await apiRequest<SchedulesResponse>(
      `/doctors/${id}/schedules`
    );

  if (
    !response.success ||
    !Array.isArray(response.schedules)
  ) {
    throw new Error(
      'Invalid schedules response'
    );
  }

  return response.schedules;
}