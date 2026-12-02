
import { apiRequest } from './client';

export type ServerMessage = {

  id: number;

  user_id: number;

  doctor_id: number;

  message: string;

  sender: 'user' | 'doctor';

  is_read: boolean;

  created_at: string;

};

export async function fetchMessages(
  token: string
): Promise<ServerMessage[]> {

  const response = await apiRequest<{
    success: boolean;
    messages: ServerMessage[];
  }>(
    '/messages',
    {
      method: 'GET',
      token,
    }
  );

  return response.messages;
}

export async function sendServerMessage(
  token: string,
  doctorId: number,
  text: string
): Promise<ServerMessage> {

  const response = await apiRequest<{
    success: boolean;
    message: ServerMessage;
  }>(
    '/messages',
    {
      method: 'POST',
      token,
      body: JSON.stringify({
        doctor_id: doctorId,
        message: text,
      }),
    }
  );

  return response.message;
}

export function clearServerMessages(
  token: string
) {

  return apiRequest<{
    success: boolean;
  }>(
    '/messages',
    {
      method: 'DELETE',
      token,
    }
  );

}
