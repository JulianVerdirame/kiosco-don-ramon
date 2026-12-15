import api from './apiClient';

export async function getSales() {
    const response = await api.get('/sales');
    return response.data?.data ?? [];
}

export async function createSale(items) {
    const response = await api.post('/sales', { items });
    return response.data?.data ?? response.data;
}

export async function saveSale(payload) {
    try {
        const items = Array.isArray(payload) ? payload : payload?.items;
        const data = await createSale(items);
        return { success: true, data };
    } catch (error) {
        return {
            success: false,
            error: error.message || 'Hubo un error al procesar la venta.'
        };
    }
}