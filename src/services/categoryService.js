import api from './apiClient';

export async function getCategories() {
  const response = await api.get('/categories');
  return response.data.data;
}

export async function getCategoryById(id) {
  const response = await api.get(`/categories/${id}`);
  return response.data.data;
}

export async function createCategory(data) {
  const response = await api.post('/categories', {
    name: data.name,
    description: data.description || ''
  });

  return response.data;
}

export async function updateCategory(id, data) {
  const response = await api.put(`/categories/${id}`, {
    name: data.name,
    description: data.description || ''
  });

  return response.data;
}

export async function deleteCategory(id) {
  const response = await api.delete(`/categories/${id}`);
  return response.data;
}

export async function countProductsByCategory(categoryId) {
  const response = await api.get('/products');
  const products = response.data.data;

  return products.filter(
    product =>
      Number(product.category_id) === Number(categoryId) &&
      Boolean(product.active)
  ).length;
}