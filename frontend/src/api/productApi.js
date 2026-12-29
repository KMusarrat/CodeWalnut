export async function searchProducts({ q, category, page, size }, signal) {
  const params = new URLSearchParams();
  if (q && q.trim().length > 0) {
    params.set('q', q.trim());
  }
  if (category) {
    params.set('category', category);
  }
  params.set('page', String(page));
  params.set('size', String(size));

  const response = await fetch(`/api/products/search?${params.toString()}`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
    signal,
  });

  if (!response.ok) {
    let message = `Search request failed (HTTP ${response.status}).`;
    try {
      const errorBody = await response.json();
      if (errorBody && typeof errorBody.message === 'string' && errorBody.message.trim().length > 0) {
        message = errorBody.message;
      }
    } catch {
      // Ignore non-JSON error bodies and keep the fallback message.
    }
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }

  return response.json();
}
