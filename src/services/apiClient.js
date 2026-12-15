import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:3000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    if (status === 401) {
      localStorage.removeItem('token');
    }

    const message = error.response?.data?.message
      || (error.response
        ? 'Ocurrió un error al comunicarse con el servidor'
        : 'No se pudo conectar con el servidor');
    const apiError = new Error(message);
    apiError.status = status;
    return Promise.reject(apiError);
  }
);

export default api;
