// Thin wrapper around fetch. We don't use axios per project rules.
// credentials: 'include' is required so the session cookie (from Passport)
// gets sent with every request.

const BASE = '/api';

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });

  const contentType = res.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await res.json() : null;

  if (!res.ok) {
    const message = (data && data.error) || `Request failed with status ${res.status}`;
    throw new Error(message);
  }

  return data;
}

export const api = {
<<<<<<< HEAD
  get: (path) => request(path, { method: 'GET' }),
=======
  get: (path, options = {}) => request(path, { method: 'GET', ...options }),
>>>>>>> feat/ahmed
  post: (path, body) => request(path, { method: 'POST', body: JSON.stringify(body) }),
  put: (path, body) => request(path, { method: 'PUT', body: JSON.stringify(body) }),
  delete: (path) => request(path, { method: 'DELETE' }),
};
