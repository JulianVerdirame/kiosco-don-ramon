
const API_URL = 'http://localhost:3000/api/providers';

async function request(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.message || 'Ocurrió un error al comunicarse con el servidor'
    );
  }

  return result;
}

export async function getProviders() {
  const result = await request(API_URL);
  return result.data;
}

export async function getProviderById(id) {
  const result = await request(`${API_URL}/${id}`);
  return result.data;
}

export async function createProvider(data) {
  return request(API_URL, {
    method: 'POST',
    body: JSON.stringify({
      name: data.name,
      phone: data.phone,
      email: data.email,
    }),
  });
}

export async function updateProvider(id, data) {
  return request(`${API_URL}/${id}`, {
    method: 'PUT',
    body: JSON.stringify({
      name: data.name,
      phone: data.phone,
      email: data.email,
    }),
  });
}

export async function deleteProvider(id) {
  return request(`${API_URL}/${id}`, {
    method: 'DELETE',
  });
}

export async function countProductsByProvider(providerId) {
  const result = await request('http://localhost:3000/api/products');

  return result.data.filter(
    (product) =>
      Number(product.provider_id) === Number(providerId) &&
      Boolean(product.active)
  ).length;
}
