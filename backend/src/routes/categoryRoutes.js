
const express = require('express');
const router = express.Router();

const connection = require('../db');

// GET: Obtener todas las categorías
router.get('/', async (req, res) => {
    try {
        const [categories] = await connection.query(
            'SELECT * FROM categories ORDER BY id ASC'
        );

        res.json({
            success: true,
            data: categories
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: 'Error al obtener las categorías'
        });
    }
});


// GET: Obtener una categoría por ID
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;

        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                success: false,
                message: 'El ID debe ser un número válido'
            });
        }

        const [categories] = await connection.query(
            'SELECT * FROM categories WHERE id = ?',
            [id]
        );

        if (categories.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Categoría no encontrada'
            });
        }

        res.json({
            success: true,
            data: categories[0]
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: 'Error al obtener la categoría'
        });
    }
});


// POST: Crear una categoría
router.post('/', async (req, res) => {
    try {
        const { name, description } = req.body;
        if (typeof name !== 'string' ||
            (description != null && typeof description !== 'string')) {
            return res.status(400).json({
            success: false,
            message: 'Los datos enviados no tienen un formato válido'
        });
    }
        if (!name || !name.trim()) {
            return res.status(400).json({
                success: false,
                message: 'El nombre de la categoría es obligatorio'
            });
        }

        if (name.trim().length > 100) {
            return res.status(400).json({
                success: false,
                message: 'El nombre no puede superar los 100 caracteres'
            });
        }

        if (description && description.length > 255) {
            return res.status(400).json({
                success: false,
                message: 'La descripción no puede superar los 255 caracteres'
            });
        }

        const [result] = await connection.query(
            'INSERT INTO categories (name, description) VALUES (?, ?)',
            [name.trim(), description?.trim() || null]
        );

        res.status(201).json({
            success: true,
            message: 'Categoría creada correctamente',
            id: result.insertId
        });

    } catch (error) {
        console.error(error);

        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                success: false,
                message: 'Ya existe una categoría con ese nombre'
            });
        }

        res.status(500).json({
            success: false,
            message: 'Error al crear la categoría'
        });
    }
    
});


// PUT: Modificar una categoría
router.put('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { name, description } = req.body;
        if (typeof name !== 'string' ||
            (description != null && typeof description !== 'string')) {
                return res.status(400).json({       
                    success: false,       
                    message: 'Los datos enviados no tienen un formato válido'
                });
            }
        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                success: false,
                message: 'El ID debe ser un número válido'
            });
        }

        if (!name || !name.trim()) {
            return res.status(400).json({
                success: false,
                message: 'El nombre de la categoría es obligatorio'
            });
        }

        if (name.trim().length > 100) {
            return res.status(400).json({
                success: false,
                message: 'El nombre no puede superar los 100 caracteres'
            });
        }

        if (description && description.length > 255) {
            return res.status(400).json({
                success: false,
                message: 'La descripción no puede superar los 255 caracteres'
            });
        }

        const [result] = await connection.query(
            'UPDATE categories SET name = ?, description = ? WHERE id = ?',
            [name.trim(), description?.trim() || null, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Categoría no encontrada'
            });
        }

        res.json({
            success: true,
            message: 'Categoría modificada correctamente'
        });

    } catch (error) {
        console.error(error);

        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                success: false,
                message: 'Ya existe otra categoría con ese nombre'
            });
        }

        res.status(500).json({
            success: false,
            message: 'Error al modificar la categoría'
        });
    }
});


// DELETE: Eliminar una categoría
router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;

        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                success: false,
                message: 'El ID debe ser un número válido'
            });
        }

        const [result] = await connection.query(
            'DELETE FROM categories WHERE id = ?',
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Categoría no encontrada'
            });
        }

        res.json({
            success: true,
            message: 'Categoría eliminada correctamente'
        });

    } catch (error) {
        console.error(error);

        if (error.code === 'ER_ROW_IS_REFERENCED_2') {
            return res.status(409).json({
                success: false,
                message: 'No se puede eliminar esta categoría porque tiene productos asociados'
            });
        }

        res.status(500).json({
            success: false,
            message: 'Error al eliminar la categoría'
        });
    }
});

module.exports = router;
