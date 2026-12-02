
import { apiRequest } from './client';

export type ServerReview = {

  id: number;

  appointment_id: number;

  rating: number;

  comment: string | null;

  doctor_name?: string;

  created_at: string;

};

export function saveReview(
  token: string,
  appointmentId: number,
  rating: number,
  comment: string
) {

  return apiRequest<{
    success: boolean;
    message: string;
    review: ServerReview;
  }>(
    '/reviews',
    {
      method: 'POST',
      token,
      body: JSON.stringify({
        appointment_id: appointmentId,
        rating,
        comment,
      }),
    }
  );
}

export async function fetchReviews(
  token: string
): Promise<ServerReview[]> {

  const response = await apiRequest<{
    success: boolean;
    reviews: ServerReview[];
  }>(
    '/reviews',
    {
      method: 'GET',
      token,
    }
  );

  return response.reviews;
}
