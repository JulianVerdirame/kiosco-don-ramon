
const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const connection = require('../db');

// GET: Obtener todos los productos
router.get('/', async (req, res) => {
    try {
        const [products] = await connection.query(`
            SELECT
                p.*,
                c.name AS category_name,
                pr.name AS provider_name
            FROM products p
            INNER JOIN categories c ON p.category_id = c.id
            INNER JOIN providers pr ON p.provider_id = pr.id
            ORDER BY p.id ASC
        `);

        res.json({
            success: true,
            data: products
        });

    } catch (error) {
        console.error('Error al obtener productos:', error);

        res.status(500).json({
            success: false,
            message: 'Error al obtener los productos'
        });
    }
});


// GET: Obtener un producto por ID
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;

        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                success: false,
                message: 'El ID debe ser un número válido'
            });
        }

        const [products] = await connection.query(`
            SELECT
                p.*,
                c.name AS category_name,
                pr.name AS provider_name
            FROM products p
            INNER JOIN categories c ON p.category_id = c.id
            INNER JOIN providers pr ON p.provider_id = pr.id
            WHERE p.id = ?
        `, [id]);

        if (products.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Producto no encontrado'
            });
        }

        res.json({
            success: true,
            data: products[0]
        });

    } catch (error) {
        console.error('Error al obtener el producto:', error);

        res.status(500).json({
            success: false,
            message: 'Error al obtener el producto'
        });
    }
});


// POST: Crear un producto
router.post('/', upload.single('image'), async (req, res) => {
    try {
        const { name, description } = req.body;

        // Convertir los valores numéricos recibidos como texto
        const price = req.body.price?.trim() === ''
            ? NaN : Number(req.body.price);

        const stock = req.body.stock?.trim() === ''
            ? NaN : Number(req.body.stock);

        const min_stock = req.body.min_stock?.trim() === ''
            ? NaN : Number(req.body.min_stock);

        const category_id = req.body.category_id?.trim() === ''
            ? NaN : Number(req.body.category_id);

        const provider_id = req.body.provider_id?.trim() === ''
            ? NaN : Number(req.body.provider_id);

        // Obtener la imagen subida o utilizar la imagen predeterminada
        const image = req.file
            ? `/uploads/products/${req.file.filename}`
            : (req.body.image?.trim() || 'coca-cola.jpg');


        // Validar tipos de datos
        if (
            typeof name !== 'string' ||
            (description != null && typeof description !== 'string')
        ) {
            return res.status(400).json({
                success: false,
                message: 'Los datos enviados tienen un formato inválido'
            });
        }

        // Validar nombre
        if (!name.trim() || name.trim().length > 100) {
            return res.status(400).json({
                success: false,
                message: 'El nombre es obligatorio y no puede superar los 100 caracteres'
            });
        }

        // Validar descripción
        if (description && description.length > 255) {
            return res.status(400).json({
                success: false,
                message: 'La descripción no puede superar los 255 caracteres'
            });
        }

        // Validar precio y stock
        if (
            !Number.isFinite(price) || price < 0 ||
            !Number.isInteger(stock) || stock < 0 ||
            !Number.isInteger(min_stock) || min_stock < 0
        ) {
            return res.status(400).json({
                success: false,
                message: 'El precio y los valores de stock no son válidos'
            });
        }

        // Validar categoría y proveedor
        if (
            !Number.isInteger(category_id) || category_id <= 0 ||
            !Number.isInteger(provider_id) || provider_id <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: 'La categoría y el proveedor deben ser válidos'
            });
        }

        // Validar longitud de la imagen
        if (image.length > 255) {
            return res.status(400).json({
                success: false,
                message: 'La imagen no puede superar los 255 caracteres'
            });
        }

        // Comprobar que exista la categoría
        const [categories] = await connection.query(
            'SELECT id FROM categories WHERE id = ?',
            [category_id]
        );

        if (categories.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'La categoría seleccionada no existe'
            });
        }

        // Comprobar que exista el proveedor
        const [providers] = await connection.query(
            'SELECT id FROM providers WHERE id = ?',
            [provider_id]
        );

        if (providers.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'El proveedor seleccionado no existe o está inactivo'
            });
        }

        // Insertar producto
        const [result] = await connection.query(
            `INSERT INTO products
            (name, description, price, stock, min_stock,
             category_id, provider_id, image)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                name.trim(),
                description?.trim() || null,
                price,
                stock,
                min_stock,
                category_id,
                provider_id,
                image
            ]
        );

        res.status(201).json({
            success: true,
            message: 'Producto creado correctamente',
            id: result.insertId
        });

    } catch (error) {
        console.error('Error al crear producto:', error);

        res.status(500).json({
            success: false,
            message: 'Error al crear el producto'
        });
    }
});


// PUT: Modificar un producto
router.put('/:id', upload.single('image'), async (req, res) => {
    try {
        const { id } = req.params;

        const { name, description } = req.body;

        // Convertir los valores numéricos recibidos como texto
        const price = req.body.price?.trim() === ''
            ? NaN : Number(req.body.price);

        const stock = req.body.stock?.trim() === ''
            ? NaN : Number(req.body.stock);

        const min_stock = req.body.min_stock?.trim() === ''
            ? NaN : Number(req.body.min_stock);

        const category_id = req.body.category_id?.trim() === ''
            ? NaN : Number(req.body.category_id);

        const provider_id = req.body.provider_id?.trim() === ''
            ? NaN : Number(req.body.provider_id);


        // Validar ID
        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                success: false,
                message: 'El ID debe ser un número válido'
            });
        }

        // Validar tipos de datos
        if (
            typeof name !== 'string' ||
            (description != null && typeof description !== 'string')
        ) {
            return res.status(400).json({
                success: false,
                message: 'Los datos enviados tienen un formato inválido'
            });
        }

        // Validar nombre
        if (!name.trim() || name.trim().length > 100) {
            return res.status(400).json({
                success: false,
                message: 'El nombre es obligatorio y no puede superar los 100 caracteres'
            });
        }

        // Validar descripción
        if (description && description.length > 255) {
            return res.status(400).json({
                success: false,
                message: 'La descripción no puede superar los 255 caracteres'
            });
        }

        // Validar precio y stock
        if (
            !Number.isFinite(price) || price < 0 ||
            !Number.isInteger(stock) || stock < 0 ||
            !Number.isInteger(min_stock) || min_stock < 0
        ) {
            return res.status(400).json({
                success: false,
                message: 'El precio y los valores de stock no son válidos'
            });
        }

        // Validar categoría y proveedor
        if (
            !Number.isInteger(category_id) || category_id <= 0 ||
            !Number.isInteger(provider_id) || provider_id <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: 'La categoría y el proveedor deben ser válidos'
            });
        }

        // Comprobar que exista el producto
        const [products] = await connection.query(
            'SELECT id, image FROM products WHERE id = ?',
            [id]
        );

        if (products.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Producto no encontrado'
            });
        }

        // Comprobar que exista la categoría
        const [categories] = await connection.query(
            'SELECT id FROM categories WHERE id = ?',
            [category_id]
        );

        if (categories.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'La categoría seleccionada no existe'
            });
        }

        // Comprobar que exista el proveedor
        const [providers] = await connection.query(
            'SELECT id FROM providers WHERE id = ?',
            [provider_id]
        );

        if (providers.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'El proveedor seleccionado no existe o está inactivo'
            });
        }

        // Conservar la imagen anterior si no se adjunta una nueva
        const productImage = req.file
            ? `/uploads/products/${req.file.filename}`
            : (req.body.image?.trim() || products[0].image);

        if (productImage.length > 255) {
            return res.status(400).json({
                success: false,
                message: 'La imagen no puede superar los 255 caracteres'
            });
        }

        // Actualizar producto
        await connection.query(
            `UPDATE products
            SET name = ?, description = ?, price = ?, stock = ?,
                min_stock = ?, category_id = ?, provider_id = ?, image = ?
            WHERE id = ?`,
            [
                name.trim(),
                description?.trim() || null,
                price,
                stock,
                min_stock,
                category_id,
                provider_id,
                productImage,
                id
            ]
        );

        res.json({
            success: true,
            message: 'Producto modificado correctamente'
        });

    } catch (error) {
        console.error('Error al modificar producto:', error);

        res.status(500).json({
            success: false,
            message: 'Error al modificar el producto'
        });
    }
});


// DELETE: Dar de baja un producto (baja lógica)
router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;

        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                success: false,
                message: 'El ID debe ser un número válido'
            });
        }

        // Comprobar que exista el producto
        const [products] = await connection.query(
            'SELECT id, active FROM products WHERE id = ?',
            [id]
        );

        if (products.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Producto no encontrado'
            });
        }

        if (!products[0].active) {
            return res.status(409).json({
                success: false,
                message: 'El producto ya se encuentra dado de baja'
            });
        }

        // Cambiar el estado a inactivo
        await connection.query(
            'UPDATE products SET active = FALSE WHERE id = ?',
            [id]
        );

        res.json({
            success: true,
            message: 'Producto dado de baja correctamente'
        });

    } catch (error) {
        console.error('Error al dar de baja el producto:', error);

        res.status(500).json({
            success: false,
            message: 'Error al dar de baja el producto'
        });
    }
});


module.exports = router;
