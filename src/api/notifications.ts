
import { apiRequest } from './client';

export type ServerNotification = {

  id: number;

  appointment_id: number | null;

  title_key: string;

  message_key: string | null;

  doctor_name: string | null;

  is_read: boolean;

  created_at: string;

};

export async function fetchNotifications(
  token: string
): Promise<ServerNotification[]> {

  const response = await apiRequest<{
    success: boolean;
    notifications: ServerNotification[];
  }>(
    '/notifications',
    {
      method: 'GET',
      token,
    }
  );

  return response.notifications;
}

export function markNotificationRead(
  token: string,
  id: number
) {

  return apiRequest<{
    success: boolean;
  }>(
    `/notifications/${id}/read`,
    {
      method: 'PATCH',
      token,
    }
  );

}

export function markAllNotificationsRead(
  token: string
) {

  return apiRequest<{
    success: boolean;
  }>(
    '/notifications/read-all',
    {
      method: 'PATCH',
      token,
    }
  );

}
