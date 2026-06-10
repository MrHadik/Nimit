import { GENERIC_ERROR } from './messages';

/**
 * Thin wrapper around fetch for the JSON API.
 * - Parses JSON responses.
 * - On 401 (expired/missing session) redirects to the login page.
 * - Throws an Error (with `.status` and `.data`) when the request fails or the
 *   API returns `{ success: false }`, so callers can use try/catch.
 */
export async function apiFetch(url, options = {}) {
  const res = await fetch(url, options);

  let data = null;
  try {
    data = await res.json();
  } catch {
    // Non-JSON response (e.g. a PDF or an empty body); leave data as null.
  }

  if (res.status === 401) {
    if (typeof window !== 'undefined' && !window.location.pathname.startsWith('/auth')) {
      window.location.href = '/auth/login';
    }
    const error = new Error('Unauthorized');
    error.status = 401;
    error.data = data;
    throw error;
  }

  if (!res.ok || (data && data.success === false)) {
    const error = new Error((data && data.error) || GENERIC_ERROR);
    error.status = res.status;
    error.data = data;
    throw error;
  }

  return data;
}

export const apiGet = (url) => apiFetch(url);

export const apiSend = (url, method, body) =>
  apiFetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
