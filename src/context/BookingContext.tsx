
import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
  ReactNode,
} from 'react';

import { Doctor } from '../data/doctors';

import { useAuth } from './AuthContext';
import { useDoctors } from './DoctorsContext';

import {
  fetchAppointments,
  createAppointment,
  cancelServerAppointment,
  completeServerAppointment,
  ServerAppointment,
} from '../api/appointments';

import {
  fetchDoctorSchedules,
} from '../api/doctors';

import {
  createDemoPayment,
} from '../api/payments';

import {
  saveReview,
} from '../api/reviews';

// TYPES

export type BookingStatus =
  | 'pending'
  | 'confirmed'
  | 'completed'
  | 'cancelled';

export type PaymentMethod =
  | 'card'
  | 'kaspi'
  | 'applePay'
  | 'googlePay'
  | 'paypal';

export type Booking = {
  id: string;
  doctor: Doctor;
  date: string;
  time: string;
  patientName: string;
  age: string;
  gender: string;
  description: string;
  price: number | null;
  status: BookingStatus;

  scheduleId?: number;

  serverId?: number;

  paymentMethod?: PaymentMethod | null;

  paymentStatus?:
    | 'pending'
    | 'paid'
    | 'cancelled'
    | 'failed';

  createdAt?: number;

  cancellationReason?: string;

  review?: {
    rating: number;
    comment: string;
  };
};

type BookingContextType = {
  selectedDoctor: Doctor | null;

  setSelectedDoctor: (
    doctor: Doctor | null
  ) => void;

  booking: Booking | null;

  setBooking: (booking: Booking) => void;

  appointments: Booking[];

  selectedAppointmentId: string | null;

  selectedAppointment: Booking | null;

  selectAppointment: (id: string) => void;

  paymentMethod: PaymentMethod | null;

  setPaymentMethod: (
    method: PaymentMethod | null
  ) => void;

  confirmBooking: () => Promise<boolean>;

  cancelAppointment: (
    id: string,
    reason?: string
  ) => Promise<boolean>;

  completeAppointment: (
    id: string
  ) => Promise<boolean>;

  rebookAppointment: (id: string) => void;

  addReview: (
    id: string,
    rating: number,
    comment: string
  ) => Promise<boolean>;

  getAppointmentById: (
    id: string
  ) => Booking | undefined;

  upcomingAppointments: Booking[];

  completedAppointments: Booking[];

  cancelledAppointments: Booking[];

  refreshAppointments: () => Promise<void>;

  loading: boolean;

  processing: boolean;

  error: string | null;

  clearBooking: () => void;
};

const BookingContext =
  createContext<BookingContextType | undefined>(
    undefined
  );

// DATE FORMAT

function formatDate(value: string) {
  const date = value.slice(0, 10);

  if (/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    const [year, month, day] = date.split('-');

    return `${day}/${month}/${year}`;
  }

  return date;
}

function normalizeDate(value: string) {

  const parts = value.split(/[./-]/);

  if (parts.length === 3 && parts[0].length !== 4) {

    const [day, month, year] = parts;

    return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
  }

  return value.slice(0, 10);
}

// PROVIDER

export function BookingProvider({
  children,
}: {
  children: ReactNode;
}) {

  const { token, user } = useAuth();

  const { doctors } = useDoctors();

  const [selectedDoctor, setSelectedDoctor] =
    useState<Doctor | null>(null);

  const [booking, setBookingState] =
    useState<Booking | null>(null);

  const [serverAppointments, setServerAppointments] =
    useState<ServerAppointment[]>([]);

  const [selectedAppointmentId, setSelectedAppointmentId] =
    useState<string | null>(null);

  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod | null>(null);

  const [loading, setLoading] =
    useState(false);

  const [processing, setProcessing] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);

  const busy = useRef(false);

  const activeToken = useRef(token);

  activeToken.current = token;

  // MAP DATABASE RECORD

  const mapAppointment = (
    item: ServerAppointment
  ): Booking => {

    const doctor = doctors.find(
      d => d.id === item.doctor_id
    );

    const fallbackDoctor: Doctor = {
      id: item.doctor_id,
      name: item.doctor_name,
      specialty: '',
      clinic: item.clinic,
      gender: 'male',
      experience: 0,
      rating: null,
      reviews: 0,
      city: '',
      address: '',
      price: Number(item.price),
      image: null,
    };

    return {

      id: String(item.id),

      serverId: item.id,

      doctor: doctor ?? fallbackDoctor,

      date: formatDate(
        item.appointment_date
      ),

      time: item.start_time.slice(0, 5),

      patientName: item.patient_name,

      age: '',

      gender: '',

      description: '',

      price: Number(item.price),

      status: item.status,

      paymentMethod:
        item.payment_method as PaymentMethod | null,

      paymentStatus:
        item.payment_status as Booking['paymentStatus'],

      cancellationReason:
        item.cancellation_reason ?? '',

      review:
        item.review_rating !== null
          ? {
              rating: item.review_rating,
              comment: item.review_comment ?? '',
            }
          : undefined,
    };
  };

  const appointments =
    serverAppointments.map(mapAppointment);

  // LOAD APPOINTMENTS

  const refreshAppointments = useCallback(
    async () => {

      if (!token) {
        setServerAppointments([]);
        return;
      }

      try {

        setLoading(true);

        setError(null);

        const result =
          await fetchAppointments(token);

        if (activeToken.current === token) {

          setServerAppointments(result);

        }

      } catch (err) {

        console.error(
          'Appointments loading error:',
          err
        );

        if (activeToken.current === token) {

          setError('appointmentsLoadFailed');

        }

      } finally {

        if (activeToken.current === token) {

          setLoading(false);

        }

      }
    },
    [token]
  );

  useEffect(() => {

    setServerAppointments([]);

    setBookingState(null);

    setSelectedDoctor(null);

    setSelectedAppointmentId(null);

    setPaymentMethod(null);

    void refreshAppointments();

  }, [refreshAppointments]);

  // SELECT BOOKING

  const setBooking = (value: Booking) => {

    if (!token || busy.current) return;

    setBookingState({
      ...value,
      serverId: undefined,
      status: 'pending',
      paymentStatus: 'pending',
      paymentMethod: null,
      createdAt: Date.now(),
    });

    setSelectedDoctor(value.doctor);

    setPaymentMethod(null);

    setSelectedAppointmentId(null);

    setError(null);

  };

  const selectAppointment = (id: string) => {
    setSelectedAppointmentId(id);
  };

  const selectedAppointment =
    appointments.find(
      item => item.id === selectedAppointmentId
    ) ?? null;

  // CONFIRM DEMO PAYMENT

  const confirmBooking =
    async (): Promise<boolean> => {

      if (
        !token ||
        !booking ||
        !paymentMethod ||
        busy.current ||
        booking.status !== 'pending' ||
        booking.price === null
      ) {
        return false;
      }

      busy.current = true;

      setProcessing(true);

      setError(null);

      try {

        let appointmentId = booking.serverId;

        // CREATE APPOINTMENT IF NECESSARY

        if (!appointmentId) {

          const schedules =
            await fetchDoctorSchedules(
              booking.doctor.id
            );

          const slot = schedules.find(item =>

            item.is_available &&

            (
              booking.scheduleId !== undefined

                ? item.id === booking.scheduleId

                : (
                    item.appointment_date.slice(0, 10)
                      === normalizeDate(booking.date)
                    &&
                    item.start_time.slice(0, 5)
                      === booking.time.slice(0, 5)
                  )
            )

          );

          if (!slot) {
            throw new Error(
              'Schedule is unavailable'
            );
          }

          const response =
            await createAppointment(
              token,
              slot.id
            );

          appointmentId =
            response.appointment.id;

          if (activeToken.current !== token) {
            return false;
          }

          setBookingState({
            ...booking,
            serverId: appointmentId,
            scheduleId: slot.id,
            price: Number(
              response.appointment.price
            ),
          });

        }

        if (activeToken.current !== token) {
          return false;
        }

        // DEMO PAYMENT

        const response =
          await createDemoPayment(
            token,
            appointmentId,
            paymentMethod
          );

        if (activeToken.current !== token) {
          return false;
        }

        const confirmed: Booking = {
          ...booking,
          id: String(appointmentId),
          serverId: appointmentId,
          price: Number(response.payment.amount),
          patientName:
            user?.full_name || booking.patientName,
          status: 'confirmed',
          paymentMethod,
          paymentStatus: 'paid',
        };

        setBookingState(confirmed);

        setSelectedAppointmentId(
          confirmed.id
        );

        await refreshAppointments();

        return activeToken.current === token;

      } catch (err) {

        console.error(
          'Booking confirmation error:',
          err
        );

        if (activeToken.current === token) {

          setError('bookingFailed');

        }

        return false;

      } finally {

        busy.current = false;

        setProcessing(false);

      }
    };

  // CANCEL APPOINTMENT

  const cancelAppointment = async (
    id: string,
    reason = ''
  ): Promise<boolean> => {

    if (!token || busy.current) {
      return false;
    }

    busy.current = true;

    setProcessing(true);

    setError(null);

    try {

      await cancelServerAppointment(
        token,
        Number(id),
        reason
      );

      if (activeToken.current !== token) {
        return false;
      }

      setBookingState(previous =>

        previous?.serverId === Number(id)

          ? {
              ...previous,
              status: 'cancelled',
              cancellationReason: reason,
              paymentStatus: 'cancelled',
            }

          : previous
      );

      await refreshAppointments();

      return true;

    } catch (err) {

      console.error(
        'Cancellation error:',
        err
      );

      setError('cancellationFailed');

      return false;

    } finally {

      busy.current = false;

      setProcessing(false);

    }
  };

  // COMPLETE DEMO APPOINTMENT

  const completeAppointment = async (
    id: string
  ): Promise<boolean> => {

    if (!token || busy.current) {
      return false;
    }

    busy.current = true;

    setProcessing(true);

    setError(null);

    try {

      await completeServerAppointment(
        token,
        Number(id)
      );

      await refreshAppointments();

      return true;

    } catch (err) {

      console.error(
        'Complete appointment error:',
        err
      );

      setError('appointmentUpdateFailed');

      return false;

    } finally {

      busy.current = false;

      setProcessing(false);

    }
  };

  // REBOOK

  const rebookAppointment = (id: string) => {

    if (busy.current) return;

    const appointment =
      appointments.find(
        item => item.id === id
      );

    if (!appointment) return;

    const activeDoctor = doctors.find(
      item => item.id === appointment.doctor.id
    );

    if (!activeDoctor) {
      setError('noDoctorsFound');
      return;
    }

    setSelectedDoctor(activeDoctor);

    setBookingState(null);

    setPaymentMethod(null);

    setSelectedAppointmentId(null);

  };

  // SAVE REVIEW

  const addReview = async (
    id: string,
    rating: number,
    comment: string
  ): Promise<boolean> => {

    if (
      !token ||
      busy.current ||
      !Number.isInteger(rating) ||
      rating < 1 ||
      rating > 5 ||
      comment.length > 500
    ) {

      return false;

    }

    busy.current = true;

    setProcessing(true);

    setError(null);

    try {

      await saveReview(
        token,
        Number(id),
        rating,
        comment.trim()
      );

      await refreshAppointments();

      return true;

    } catch (err) {

      console.error(
        'Review error:',
        err
      );

      setError('reviewSaveFailed');

      return false;

    } finally {

      busy.current = false;

      setProcessing(false);

    }
  };

  // GET BY ID

  const getAppointmentById = (
    id: string
  ) => {

    return appointments.find(
      item => item.id === id
    );

  };

  // FILTER

  const upcomingAppointments =
    appointments.filter(
      item =>
        item.status === 'pending' ||
        item.status === 'confirmed'
    );

  const completedAppointments =
    appointments.filter(
      item => item.status === 'completed'
    );

  const cancelledAppointments =
    appointments.filter(
      item => item.status === 'cancelled'
    );

  // CLEAR CURRENT BOOKING

  const clearBooking = () => {

    if (busy.current) return;

    setBookingState(null);

    setSelectedDoctor(null);

    setPaymentMethod(null);

    setSelectedAppointmentId(null);

    setError(null);

  };

  return (
    <BookingContext.Provider
      value={{

        selectedDoctor,
        setSelectedDoctor,

        booking,
        setBooking,

        appointments,

        selectedAppointmentId,
        selectedAppointment,
        selectAppointment,

        paymentMethod,
        setPaymentMethod,

        confirmBooking,

        cancelAppointment,
        completeAppointment,
        rebookAppointment,

        addReview,
        getAppointmentById,

        upcomingAppointments,
        completedAppointments,
        cancelledAppointments,

        refreshAppointments,

        loading,
        processing,
        error,

        clearBooking,

      }}
    >
      {children}
    </BookingContext.Provider>
  );
}

export function useBooking() {

  const context =
    useContext(BookingContext);

  if (!context) {

    throw new Error(
      'BookingProvider is not connected'
    );

  }

  return context;
}
