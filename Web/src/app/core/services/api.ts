const apiBase = '/api/v1';

export class ApiError extends Error {
  constructor(readonly status: number) {
    super(`API request failed (${status})`);
  }
}

export async function apiRequest(path: string, options: RequestInit = {}) {
  const headers = new Headers(options.headers);
  const method = options.method?.toUpperCase() ?? 'GET';

  if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) {
    const csrfCookie = document.cookie.split(';').map((cookie) => cookie.trim())
      .find((cookie) => cookie.startsWith('csrftoken='));
    if (csrfCookie) {
      headers.set('x-csrftoken', decodeURIComponent(csrfCookie.slice('csrftoken='.length)));
    }
  }

  const response = await fetch(`${apiBase}${path}`, {
    ...options,
    credentials: 'include',
    headers,
  });

  if (!response.ok) {
    throw new ApiError(response.status);
  }

  return response;
}
