
import { apiRequest } from './client';

export type ServerPaymentMethod =
  | 'card'
  | 'kaspi'
  | 'applePay'
  | 'googlePay'
  | 'paypal';

export type ServerPayment = {

  id: number;

  appointment_id: number;

  amount: string | number;

  currency: string;

  payment_method: ServerPaymentMethod;

  payment_status:
    | 'pending'
    | 'paid'
    | 'failed'
    | 'cancelled';

  is_demo: boolean;

  created_at: string;

};

type PaymentResponse = {

  success: boolean;

  message: string;

  payment: ServerPayment;

};

export function createDemoPayment(
  token: string,
  appointmentId: number,
  method: ServerPaymentMethod
) {

  return apiRequest<PaymentResponse>(
    '/payments',
    {
      method: 'POST',
      token,
      body: JSON.stringify({
        appointment_id: appointmentId,
        payment_method: method,
      }),
    }
  );
}

export async function fetchPayments(
  token: string
): Promise<ServerPayment[]> {

  const response = await apiRequest<{
    success: boolean;
    payments: ServerPayment[];
  }>(
    '/payments',
    {
      method: 'GET',
      token,
    }
  );

  return response.payments;
}
