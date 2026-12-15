import api from './apiClient';

export async function getProviders() {
  const response = await api.get('/providers');
  return response.data.data;
}

export async function getProviderById(id) {
  const response = await api.get(`/providers/${id}`);
  return response.data.data;
}

export async function createProvider(data) {
  const response = await api.post('/providers', {
    name: data.name,
    phone: data.phone,
    email: data.email
  });

  return response.data;
}

export async function updateProvider(id, data) {
  const response = await api.put(`/providers/${id}`, {
    name: data.name,
    phone: data.phone,
    email: data.email
  });

  return response.data;
}

export async function deleteProvider(id) {
  const response = await api.delete(`/providers/${id}`);
  return response.data;
}

export async function countProductsByProvider(providerId) {
  const response = await api.get('/products');
  const products = response.data.data;

  return products.filter(
    product =>
      Number(product.provider_id) === Number(providerId) &&
      Boolean(product.active)
  ).length;
}