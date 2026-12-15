import api from './apiClient';
const API_URL = 'http://localhost:3000/api/products';
const API_URL_AXIOS = '/products';

// Convierte el formato que devuelve MySQL al formato que utiliza React.
function mapProduct(product) {
  return {
    id: product.id,
    name: product.name,
    description: product.description ?? '',
    price: Number(product.price),
    stock: Number(product.stock),
    minStock: Number(product.min_stock),
    categoryId: Number(product.category_id),
    providerId: Number(product.provider_id),
    categoryName: product.category_name,
    providerName: product.provider_name,
    active: Boolean(product.active),
    image: product.image || 'coca-cola.jpg',
  };
}

// **************************************************************
// ¡¡¡ CODIGO OBSOLETO A ELIMINAR Y REEMPLAZAR POR requestAxios !!!
// Centraliza las peticiones y el manejo de errores de la API.
async function request(url, options = {}) {
  const isFormData = options.body instanceof FormData;

  const response = await fetch(url, {
    ...options,
    headers: {
      // FormData establece automáticamente el Content-Type y su boundary.
      ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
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
// **************************************************************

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

// Devuelve los productos activos y aplica los filtros en React.
export async function getProducts(filters = {}) {
  const result = await requestAxios(API_URL_AXIOS); // SE REEMPLAZO request POR requestAxios

  const {
    search = '',
    categoryId,
    providerId,
    onlyLowStock = false
  } = filters;

  const query = search.trim().toLowerCase();

  return result.data.data // SE AGREGA UN .data MAS NECESARIO PARA PODER ACCEDER A LA DATA QUE CONTIENE LA RESPUESTA DE AXIOS
    .map(mapProduct)
    .filter((product) => product.active)
    .filter((product) => !query || product.name.toLowerCase().includes(query))
    .filter((product) => !categoryId || product.categoryId === Number(categoryId))
    .filter((product) => !providerId || product.providerId === Number(providerId))
    .filter((product) => !onlyLowStock || getStockStatus(product) !== 'normal');
}

// Busca un producto por su ID.
export async function getProductById(id) {
  const result = await request(`${API_URL}/${id}`);
  const product = mapProduct(result.data);

  return product.active ? product : null;
}

// Determina el estado del stock.
export function getStockStatus(product) {
  if (product.stock <= 0) return 'sin-stock';
  if (product.stock <= product.minStock) return 'bajo';
  return 'normal';
}

// Devuelve los productos que necesitan reposición.
export async function getLowStockProducts() {
  return getProducts({ onlyLowStock: true });
}

// Prepara los datos y la imagen para enviarlos mediante FormData.
function prepareProduct(data) {
  const formData = new FormData();

  formData.append('name', data.name);
  formData.append('description', data.description ?? '');
  formData.append('price', Number(data.price));
  formData.append('stock', Number(data.stock));
  formData.append('min_stock', Number(data.minStock));
  formData.append('category_id', Number(data.categoryId));
  formData.append('provider_id', Number(data.providerId));

  // Si se seleccionó una imagen nueva, enviar el archivo.
  if (data.imageFile instanceof File) {
    formData.append('image', data.imageFile);
  } else if (data.image) {
    // Si no se seleccionó otra imagen, conservar la existente.
    formData.append('image', data.image);
  }

  return formData;
}

// Crea un producto.
export async function createProduct(data) {
  return request(API_URL, {
    method: 'POST',
    body: prepareProduct(data),
  });
}

// Actualiza un producto existente.
export async function updateProduct(id, data) {
  return request(`${API_URL}/${id}`, {
    method: 'PUT',
    body: prepareProduct(data),
  });
}

// Realiza la baja lógica del producto.
export async function deleteProduct(id) {
  return request(`${API_URL}/${id}`, {
    method: 'DELETE',
  });
}

// Compatibilidad temporal con los servicios de categorías y proveedores.
export const getProductsRaw = () => [];

// Descuento temporal de stock mediante el endpoint PUT.
export async function decreaseStock(id, quantity) {
  const qty = Number(quantity);

  if (!Number.isInteger(qty) || qty <= 0) {
    throw new Error('La cantidad debe ser un entero mayor a 0');
  }

  const product = await getProductById(id);

  if (!product) {
    throw new Error('El producto no existe');
  }

  if (product.stock < qty) {
    throw new Error(
      `Stock insuficiente de "${product.name}" (disponible: ${product.stock})`
    );
  }

  await updateProduct(id, {
    ...product,
    stock: product.stock - qty,
  });

  return product.stock - qty;
}
