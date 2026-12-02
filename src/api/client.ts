
export const SERVER_URL =
  'http://127.0.0.1:5000';

export const API_URL =
  `${SERVER_URL}/api`;

type RequestOptions = RequestInit & {
  token?: string;
};

export function resolveImageUrl(
  image: string | null
): string | null {

  if (!image) return null;

  if (/^https?:\/\//i.test(image)) {
    return image;
  }

  if (image.startsWith('/images/doctors/')) {
    return `${SERVER_URL}${image}`;
  }

  return null;
}

export async function apiRequest<T>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<T> {

  const {
    token,
    ...requestOptions
  } = options;

  const headers = new Headers(
    requestOptions.headers
  );

  headers.set(
    'Content-Type',
    'application/json'
  );

  if (token) {

    headers.set(
      'Authorization',
      `Bearer ${token}`
    );

  }

  let response: Response;

  try {

    response = await fetch(
      `${API_URL}${endpoint}`,
      {
        ...requestOptions,
        headers,
      }
    );

  } catch {

    throw new Error(
      'Unable to connect to server'
    );

  }

  const data = await response.json();

  if (!response.ok) {

    throw new Error(
      data.message || 'Request failed'
    );

  }

  return data as T;
}
