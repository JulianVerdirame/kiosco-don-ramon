
import api from './apiClient';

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

// Devuelve los productos y aplica los filtros en React.
export async function getProducts(filters = {}) {
  const response = await api.get('/products');

  const {
    search = '',
    categoryId,
    providerId,
    onlyLowStock = false
  } = filters;

  const query = search.trim().toLowerCase();

  return response.data.data
    .map(mapProduct)
    .filter(product => product.active)
    .filter(product => !query || product.name.toLowerCase().includes(query))
    .filter(product => !categoryId || product.categoryId === Number(categoryId))
    .filter(product => !providerId || product.providerId === Number(providerId))
    .filter(product => !onlyLowStock || getStockStatus(product) !== 'normal');
}

// Busca un producto por su ID.
export async function getProductById(id) {
  const response = await api.get(`/products/${id}`);
  const product = mapProduct(response.data.data);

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

  if (data.imageFile instanceof File) {
    formData.append('image', data.imageFile);
  } else if (data.image) {
    formData.append('image', data.image);
  }

  return formData;
}

// Crea un producto.
export async function createProduct(data) {
  const formData = prepareProduct(data);

  const response = await api.post('/products', formData, {
    headers: {
      'Content-Type': undefined
    }
  });

  return response.data;
}

// Actualiza un producto existente.
export async function updateProduct(id, data) {
  const formData = prepareProduct(data);

  const response = await api.put(`/products/${id}`, formData, {
    headers: {
      'Content-Type': undefined
    }
  });

  return response.data;
}

// Realiza la baja lógica del producto.
export async function deleteProduct(id) {
  const response = await api.delete(`/products/${id}`);
  return response.data;
}

// Compatibilidad temporal con otros servicios.
export const getProductsRaw = () => [];

// Descuento de stock mediante el endpoint PUT.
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
    stock: product.stock - qty
  });

  return product.stock - qty;
}
