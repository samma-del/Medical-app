
import { apiRequest } from './client';

export type ServerAppointment = {

  id: number;

  user_id: number;

  patient_name: string;

  doctor_id: number;

  doctor_name: string;

  clinic: string;

  appointment_date: string;

  start_time: string;

  end_time: string;

  price: number | string;

  status:
    | 'pending'
    | 'confirmed'
    | 'completed'
    | 'cancelled';

  cancellation_reason: string | null;

  payment_method: string | null;

  payment_status: string | null;

  review_rating: number | null;

  review_comment: string | null;

};

export type AppointmentRecord = {

  id: number;

  user_id: number;

  schedule_id: number;

  price: string | number;

  status:
    | 'pending'
    | 'confirmed'
    | 'completed'
    | 'cancelled';

};

type AppointmentsResponse = {

  success: boolean;

  appointments: ServerAppointment[];

};

type AppointmentResponse = {

  success: boolean;

  appointment: ServerAppointment;

};

type AppointmentActionResponse = {

  success: boolean;

  message: string;

  appointment: AppointmentRecord;

};

// GET ALL

export async function fetchAppointments(
  token: string
): Promise<ServerAppointment[]> {

  const response =
    await apiRequest<AppointmentsResponse>(
      '/appointments',
      {
        method: 'GET',
        token,
      }
    );

  return response.appointments;
}

// GET ONE

export async function fetchAppointment(
  token: string,
  id: number
): Promise<ServerAppointment> {

  const response =
    await apiRequest<AppointmentResponse>(
      `/appointments/${id}`,
      {
        method: 'GET',
        token,
      }
    );

  return response.appointment;
}

// CREATE

export async function createAppointment(
  token: string,
  scheduleId: number
) {

  return apiRequest<AppointmentActionResponse>(
    '/appointments',
    {
      method: 'POST',
      token,
      body: JSON.stringify({
        schedule_id: scheduleId,
      }),
    }
  );
}

// CANCEL

export async function cancelServerAppointment(
  token: string,
  id: number,
  reason: string
) {

  return apiRequest<AppointmentActionResponse>(
    `/appointments/${id}/cancel`,
    {
      method: 'PATCH',
      token,
      body: JSON.stringify({
        reason,
      }),
    }
  );
}

// COMPLETE

export async function completeServerAppointment(
  token: string,
  id: number
) {

  return apiRequest<AppointmentActionResponse>(
    `/appointments/${id}/complete`,
    {
      method: 'PATCH',
      token,
    }
  );
}
