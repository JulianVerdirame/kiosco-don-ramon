const express = require('express');
const router = express.Router();
const connection = require('../db');

// Integración con integrante 1: reemplazar por middleware JWT (req.user)
function getCurrentUser(req) {
    if (req.user && req.user.id) {
        return {
            id: Number(req.user.id),
            role: req.user.role
        };
    }

    // Simulación temporal de usuario para pruebas
    const testId = Number(req.headers['x-user-id']) || 1;
    const testRole = req.headers['x-user-role'] || 'admin';
    return { id: testId, role: testRole };
}

// GET: Obtener historial de ventas (admin ve todas, empleado solo las suyas)
router.get('/', async (req, res) => {
    try {
        const currentUser = getCurrentUser(req);

        // Consulta a tablas sales y users
        let query = `
            SELECT
                s.id,
                s.employee_id AS employeeId,
                u.name AS employeeName,
                s.date,
                s.total
            FROM sales s
            INNER JOIN users u ON s.employee_id = u.id
        `;
        const params = [];

        // Filtrar ventas si no es admin
        if (currentUser.role !== 'admin') {
            query += ' WHERE s.employee_id = ?';
            params.push(currentUser.id);
        }

        query += ' ORDER BY s.date DESC, s.id DESC';

        const [sales] = await connection.query(query, params);

        if (sales.length === 0) {
            return res.json({
                success: true,
                data: []
            });
        }

        // Consulta a tabla sale_items
        const saleIds = sales.map((s) => s.id);
        const [items] = await connection.query(
            `SELECT
                id,
                sale_id AS saleId,
                product_id AS productId,
                product_name AS productName,
                quantity,
                unit_price AS unitPrice,
                subtotal
            FROM sale_items
            WHERE sale_id IN (?)
            ORDER BY id ASC`,
            [saleIds]
        );

        // Agrupar ítems por venta
        const itemsBySaleId = {};
        for (const item of items) {
            if (!itemsBySaleId[item.saleId]) {
                itemsBySaleId[item.saleId] = [];
            }
            itemsBySaleId[item.saleId].push({
                id: item.id,
                productId: item.productId,
                productName: item.productName,
                quantity: Number(item.quantity),
                unitPrice: Number(item.unitPrice),
                subtotal: Number(item.subtotal)
            });
        }

        const formattedSales = sales.map((sale) => ({
            id: sale.id,
            employeeId: sale.employeeId,
            employeeName: sale.employeeName,
            date: sale.date,
            total: Number(sale.total),
            items: itemsBySaleId[sale.id] || []
        }));

        res.json({
            success: true,
            data: formattedSales
        });

    } catch (error) {
        console.error('Error al obtener las ventas:', error);

        res.status(500).json({
            success: false,
            message: 'Error al obtener el historial de ventas'
        });
    }
});

// POST: Registrar una nueva venta y descontar stock
router.post('/', async (req, res) => {
    const dbConn = await connection.getConnection();

    try {
        const currentUser = getCurrentUser(req);
        const { items } = req.body;

        // Validar lista de ítems
        if (!Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'La venta debe contener al menos un producto'
            });
        }

        // Agrupar cantidades por producto
        const groupedItems = new Map();
        for (const rawItem of items) {
            const productId = Number(rawItem.productId ?? rawItem.id);
            const quantity = Number(rawItem.quantity);

            if (!Number.isInteger(productId) || productId <= 0 || !Number.isInteger(quantity) || quantity <= 0) {
                return res.status(400).json({
                    success: false,
                    message: 'Los productos y cantidades de la venta deben ser válidos'
                });
            }

            groupedItems.set(productId, (groupedItems.get(productId) || 0) + quantity);
        }

        await dbConn.beginTransaction();

        // Validar usuario activo en tabla users
        const [users] = await dbConn.query(
            'SELECT id, name, active FROM users WHERE id = ?',
            [currentUser.id]
        );

        if (users.length === 0 || !users[0].active) {
            await dbConn.rollback();
            return res.status(403).json({
                success: false,
                message: 'El usuario no está autorizado o se encuentra inactivo'
            });
        }

        let calculatedTotal = 0;
        const validatedItems = [];

        // Validar stock y precios en tabla products
        for (const [productId, quantity] of groupedItems.entries()) {
            const [products] = await dbConn.query(
                'SELECT id, name, price, stock, active FROM products WHERE id = ? FOR UPDATE',
                [productId]
            );

            if (products.length === 0 || !products[0].active) {
                await dbConn.rollback();
                return res.status(404).json({
                    success: false,
                    message: `El producto con ID ${productId} no existe o está dado de baja`
                });
            }

            const product = products[0];

            if (product.stock < quantity) {
                await dbConn.rollback();
                return res.status(409).json({
                    success: false,
                    message: `Stock insuficiente para "${product.name}" (disponible: ${product.stock}, solicitado: ${quantity})`
                });
            }

            const unitPrice = Number(product.price);
            const subtotal = Number((unitPrice * quantity).toFixed(2));
            calculatedTotal = Number((calculatedTotal + subtotal).toFixed(2));

            validatedItems.push({
                productId: product.id,
                productName: product.name,
                quantity,
                unitPrice,
                subtotal
            });
        }

        // Insertar cabecera en tabla sales
        const [saleResult] = await dbConn.query(
            'INSERT INTO sales (employee_id, total) VALUES (?, ?)',
            [currentUser.id, calculatedTotal]
        );
        const saleId = saleResult.insertId;

        // Insertar detalle en tabla sale_items y descontar stock en tabla products
        for (const item of validatedItems) {
            await dbConn.query(
                `INSERT INTO sale_items
                (sale_id, product_id, product_name, quantity, unit_price, subtotal)
                VALUES (?, ?, ?, ?, ?, ?)`,
                [saleId, item.productId, item.productName, item.quantity, item.unitPrice, item.subtotal]
            );

            await dbConn.query(
                'UPDATE products SET stock = stock - ? WHERE id = ?',
                [item.quantity, item.productId]
            );
        }

        await dbConn.commit();

        res.status(201).json({
            success: true,
            message: 'Venta registrada correctamente',
            data: {
                id: saleId,
                employeeId: currentUser.id,
                employeeName: users[0].name,
                total: calculatedTotal,
                items: validatedItems
            }
        });

    } catch (error) {
        await dbConn.rollback();
        console.error('Error al registrar la venta:', error);

        res.status(500).json({
            success: false,
            message: 'Error interno al registrar la venta'
        });
    } finally {
        dbConn.release();
    }
});

module.exports = router;