const apiBase = '/api/v1';

export class ApiError extends Error {
  constructor(readonly status: number, readonly userMessage?: string) {
    super(userMessage ?? `API request failed (${status})`);
  }
}

export function apiUrl(path: string) {
  return `${apiBase}${path}`;
}

function csrfToken() {
  const cookie = document.cookie.split(';').map((part) => part.trim())
    .find((part) => part.startsWith('csrftoken='));
  return cookie ? decodeURIComponent(cookie.slice('csrftoken='.length)) : undefined;
}

function userMessage(body: unknown) {
  if (typeof body !== 'object' || !body || !('error' in body)) return undefined;
  const error = body.error;
  if (typeof error !== 'object' || !error || !('message' in error)) return undefined;
  return typeof error.message === 'string' ? error.message : undefined;
}

export async function apiRequest(path: string, options: RequestInit = {}) {
  const headers = new Headers(options.headers);
  const method = options.method?.toUpperCase() ?? 'GET';

  if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) {
    const token = csrfToken();
    if (token) headers.set('x-csrftoken', token);
  }

  const response = await fetch(apiUrl(path), {
    ...options,
    credentials: 'include',
    headers,
  });

  if (!response.ok) {
    const body: unknown = await response.json().catch(() => undefined);
    throw new ApiError(response.status, userMessage(body));
  }

  return response;
}

export function apiUpload<T>(path: string, data: FormData, onProgress: (percent: number) => void) {
  return new Promise<T>((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open('POST', apiUrl(path));
    request.withCredentials = true;
    request.responseType = 'json';
    const token = csrfToken();
    if (token) request.setRequestHeader('x-csrftoken', token);
    request.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(Math.round(event.loaded / event.total * 100));
    };
    request.onload = () => {
      if (request.status >= 200 && request.status < 300 && request.response) {
        resolve(request.response as T);
      } else {
        reject(new ApiError(request.status, userMessage(request.response)));
      }
    };
    request.onerror = () => reject(new ApiError(0));
    request.send(data);
  });
}
