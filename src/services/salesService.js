const API_URL = 'http://localhost:3000/api';

// Integración con integrante 1: enviar token JWT cuando esté listo
function getHeaders() {
    const token = localStorage.getItem('token');
    const headers = { 'Content-Type': 'application/json' };

    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    return headers;
}

// Consulta a tabla sales y sale_items vía GET /api/sales
export async function getSales() {
    const response = await fetch(`${API_URL}/sales`, {
        headers: getHeaders()
    });
    const data = await response.json();

    if (!response.ok || !data.success) {
        throw new Error(data.message || 'Error al obtener las ventas');
    }

    return data.data;
}

// Registra venta y descuenta stock en backend vía POST /api/sales
export async function saveSale(saleData) {
    try {
        const items = (saleData.items || []).map((item) => ({
            productId: item.productId ?? item.id,
            quantity: item.quantity
        }));

        const response = await fetch(`${API_URL}/sales`, {
            method: 'POST',
            headers: getHeaders(),
            body: JSON.stringify({ items })
        });
        const data = await response.json();

        if (!response.ok || !data.success) {
            return {
                success: false,
                error: data.message || 'Error al guardar la venta'
            };
        }

        return { success: true, sale: data.data };
    } catch (error) {
        return {
            success: false,
            error: error.message || 'Error de conexión con el servidor'
        };
    }
}