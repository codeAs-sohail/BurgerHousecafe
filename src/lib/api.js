const API_BASE = '/api';

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || `Request failed (${response.status})`);
  }
  return data;
}

export const api = {
  health: () => request('/health'),
  getMenu: (params = {}) => {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(([, val]) => val !== undefined && val !== '')
    );
    const query = new URLSearchParams(cleanParams).toString();
    return request(`/menu${query ? `?${query}` : ''}`);
  },
  getDeals: () => request('/deals'),
  getGallery: (category) =>
    request(`/gallery${category && category !== 'All' ? `?category=${encodeURIComponent(category)}` : ''}`),
  getReviews: () => request('/reviews'),
  postFeedback: (payload) => request('/feedback', { method: 'POST', body: JSON.stringify(payload) }),
  getOrder: (orderId) => request(`/orders/${encodeURIComponent(orderId)}`),
  createOrder: (payload) => request('/orders', { method: 'POST', body: JSON.stringify(payload) }),
  confirmOrder: (orderId) =>
    request(`/orders/${encodeURIComponent(orderId)}/confirm`, { method: 'PATCH' }),
  sendContact: (payload) => request('/contact', { method: 'POST', body: JSON.stringify(payload) }),
};
