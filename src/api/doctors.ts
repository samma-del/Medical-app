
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

export function mapDoctor(
  item: ServerDoctor,
  language: string
): Doctor {

  const specialty =
    language === 'kk'
      ? item.specialty_kk
      : language === 'en'
      ? item.specialty_en
      : item.specialty_ru;

  return {

    id: item.id,

    name: item.full_name,

    specialty,

    gender:
      item.gender === 'female'
        ? 'female'
        : 'male',

    experience: Number(item.experience),

    rating:
      item.rating === null
        ? null
        : Number(item.rating),

    reviews: Number(item.review_count),

    price:
      item.price === null
        ? null
        : Number(item.price),

    clinic: item.clinic,

    city: item.city,

    address: item.address || '',

    image: resolveImageUrl(item.image_url),

  };

}

export async function fetchDoctors(
  search = '',
  gender = ''
): Promise<ServerDoctor[]> {

  const params = new URLSearchParams();

  if (search.trim()) {
    params.set('search', search.trim());
  }

  if (gender) {
    params.set('gender', gender);
  }

  const query = params.toString();

  const response =
    await apiRequest<DoctorsResponse>(
      `/doctors${query ? `?${query}` : ''}`
    );

  return response.doctors;
}

export async function fetchDoctor(
  id: number
): Promise<ServerDoctor> {

  const response = await apiRequest<{
    success: boolean;
    doctor: ServerDoctor;
  }>(`/doctors/${id}`);

  return response.doctor;
}

export async function fetchDoctorSchedules(
  id: number
): Promise<DoctorSchedule[]> {

  const response =
    await apiRequest<SchedulesResponse>(
      `/doctors/${id}/schedules`
    );

  return response.schedules;
}
