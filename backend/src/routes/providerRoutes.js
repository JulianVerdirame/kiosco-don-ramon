
const express = require('express');
const router = express.Router();
const connection = require('../db');

// ========================================
// GET: Obtener todos los proveedores
// ========================================
router.get('/', async (req, res) => {
    try {
        const [providers] = await connection.query(
            'SELECT * FROM providers ORDER BY id ASC'
        );

        res.json({
            success: true,
            data: providers
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener los proveedores'
        });
    }
});

// ========================================
// GET: Obtener un proveedor por ID
// ========================================
router.get('/:id', async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                success: false,
                message: 'El ID del proveedor no es válido'
            });
        }

        const [providers] = await connection.query(
            'SELECT * FROM providers WHERE id = ?',
            [id]
        );

        if (providers.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Proveedor no encontrado'
            });
        }

        res.json({
            success: true,
            data: providers[0]
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener el proveedor'
        });
    }
});

// ========================================
// POST: Crear un proveedor
// ========================================
router.post('/', async (req, res) => {
    try {
        const { name, phone, email } = req.body;

        // Validar tipos de datos
        if (
            typeof name !== 'string' ||
            typeof phone !== 'string' ||
            typeof email !== 'string'
        ) {
            return res.status(400).json({
                success: false,
                message: 'Los datos enviados no tienen un formato válido'
            });
        }

        // Validar campos obligatorios
        if (
            name.trim() === '' ||
            phone.trim() === '' ||
            email.trim() === ''
        ) {
            return res.status(400).json({
                success: false,
                message: 'Todos los campos son obligatorios'
            });
        }

        // Validar longitudes
        if (
            name.trim().length > 100 ||
            phone.trim().length > 30 ||
            email.trim().length > 100
        ) {
            return res.status(400).json({
                success: false,
                message: 'Uno o más campos superan la longitud permitida'
            });
        }

        // Validar formato del email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(email.trim())) {
            return res.status(400).json({
                success: false,
                message: 'El correo electrónico no es válido'
            });
        }

        const [result] = await connection.query(
            `INSERT INTO providers (name, phone, email)
             VALUES (?, ?, ?)`,
            [name.trim(), phone.trim(), email.trim()]
        );

        res.status(201).json({
            success: true,
            message: 'Proveedor creado correctamente',
            id: result.insertId
        });

    } catch (error) {
        console.error(error);

        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                success: false,
                message: 'Ya existe un proveedor con ese correo electrónico'
            });
        }

        res.status(500).json({
            success: false,
            message: 'Error al crear el proveedor'
        });
    }
});

// ========================================
// PUT: Modificar un proveedor
// ========================================
router.put('/:id', async (req, res) => {
    try {
        const id = Number(req.params.id);
        const { name, phone, email } = req.body;

        // Validar ID
        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                success: false,
                message: 'El ID del proveedor no es válido'
            });
        }

        // Validar tipos de datos
        if (
            typeof name !== 'string' ||
            typeof phone !== 'string' ||
            typeof email !== 'string'
        ) {
            return res.status(400).json({
                success: false,
                message: 'Los datos enviados no tienen un formato válido'
            });
        }

        // Validar campos obligatorios
        if (
            name.trim() === '' ||
            phone.trim() === '' ||
            email.trim() === ''
        ) {
            return res.status(400).json({
                success: false,
                message: 'Todos los campos son obligatorios'
            });
        }

        // Validar longitudes
        if (
            name.trim().length > 100 ||
            phone.trim().length > 30 ||
            email.trim().length > 100
        ) {
            return res.status(400).json({
                success: false,
                message: 'Uno o más campos superan la longitud permitida'
            });
        }

        // Validar email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(email.trim())) {
            return res.status(400).json({
                success: false,
                message: 'El correo electrónico no es válido'
            });
        }

        // Comprobar que el proveedor exista
        const [providers] = await connection.query(
            'SELECT id FROM providers WHERE id = ?',
            [id]
        );

        if (providers.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Proveedor no encontrado'
            });
        }

        const [result] = await connection.query(
            `UPDATE providers
             SET name = ?, phone = ?, email = ?
             WHERE id = ?`,
            [name.trim(), phone.trim(), email.trim(), id]
        );

        res.json({
            success: true,
            message: 'Proveedor actualizado correctamente'
        });

    } catch (error) {
        console.error(error);

        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                success: false,
                message: 'Ya existe otro proveedor con ese correo electrónico'
            });
        }

        res.status(500).json({
            success: false,
            message: 'Error al actualizar el proveedor'
        });
    }
});

// ========================================
// DELETE: Eliminar un proveedor
// ========================================
router.delete('/:id', async (req, res) => {
    try {
        const id = Number(req.params.id);

        // Validar ID
        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                success: false,
                message: 'El ID del proveedor no es válido'
            });
        }

        // Comprobar que exista
        const [providers] = await connection.query(
            'SELECT id FROM providers WHERE id = ?',
            [id]
        );

        if (providers.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Proveedor no encontrado'
            });
        }

        await connection.query(
            'DELETE FROM providers WHERE id = ?',
            [id]
        );

        res.json({
            success: true,
            message: 'Proveedor eliminado correctamente'
        });

    } catch (error) {
        console.error(error);

        if (error.code === 'ER_ROW_IS_REFERENCED_2') {
            return res.status(409).json({
                success: false,
                message: 'No se puede eliminar el proveedor porque tiene productos asociados'
            });
        }

        res.status(500).json({
            success: false,
            message: 'Error al eliminar el proveedor'
        });
    }
});

module.exports = router;
