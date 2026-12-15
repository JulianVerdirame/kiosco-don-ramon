import api from './apiClient';
const API_URL = 'http://localhost:3000/api/categories';
const API_URL_AXIOS = '/categories';


// **************************************************************
// ¡¡¡ CODIGO OBSOLETO A ELIMINAR Y REEMPLAZAR POR requestAxios !!!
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
//**************************************************************

// -----> NUEVA FUNCION PARA PETICIONES A LA API <-----
async function requestAxios(url) {
  try {
    const response = await api.get(url);
    return response;
  } catch (error) {
    throw new Error(
      error.response?.data?.message || 'Ocurrió un error al comunicarse con el servidor'
    );
  }
}

// Obtener todas las categorías
export async function getCategories() {
  const result = await requestAxios(API_URL_AXIOS); // SE REEMPLAZO request POR requestAxios
  return result.data.data; // SE AGREGA UN .data MAS NECESARIO PARA PODER ACCEDER A LA DATA QUE CONTIENE LA RESPUESTA DE AXIOS
}

// Obtener una categoría por su ID
export async function getCategoryById(id) {
  const result = await request(`${API_URL}/${id}`);
  return result.data;
}

// Crear una categoría
export async function createCategory(data) {
  return request(API_URL, {
    method: 'POST',
    body: JSON.stringify({
      name: data.name,
      description: data.description || '',
    }),
  });
}

// Actualizar una categoría
export async function updateCategory(id, data) {
  return request(`${API_URL}/${id}`, {
    method: 'PUT',
    body: JSON.stringify({
      name: data.name,
      description: data.description || '',
    }),
  });
}

// Eliminar una categoría
export async function deleteCategory(id) {
  return request(`${API_URL}/${id}`, {
    method: 'DELETE',
  });
}

// Contar productos asociados a una categoría
export async function countProductsByCategory(categoryId) {
  const result = await request('http://localhost:3000/api/products');

  return result.data.filter(
    (product) =>
      Number(product.category_id) === Number(categoryId) &&
      Boolean(product.active)
  ).length;
}
