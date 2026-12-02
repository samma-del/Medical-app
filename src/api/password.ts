
import { apiRequest } from './client';

type PasswordResponse = {
  success: boolean;
  message: string;
};

export async function changeServerPassword(
  token: string,
  currentPassword: string,
  newPassword: string
): Promise<PasswordResponse> {

  return apiRequest<PasswordResponse>(
    '/password/change',
    {
      method: 'POST',

      token,

      body: JSON.stringify({

        current_password: currentPassword,

        new_password: newPassword,

      }),
    }
  );

}
