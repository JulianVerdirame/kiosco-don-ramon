const connection = require('../db');

const parseNumber = (value) => {
  const normalized = typeof value === 'string' ? value.trim() : value;
  return normalized === '' ? NaN : Number(normalized);
};

const getProductFields = (req) => ({
  name: req.body.name,
  description: req.body.description,
  price: parseNumber(req.body.price),
  stock: parseNumber(req.body.stock),
  min_stock: parseNumber(req.body.min_stock),
  category_id: parseNumber(req.body.category_id),
  provider_id: parseNumber(req.body.provider_id)
});

const validateProductFields = ({ name, description, price, stock, min_stock, category_id, provider_id, image }) => {
  if (
    typeof name !== 'string' ||
    (description != null && typeof description !== 'string')
  ) {
    return 'Los datos enviados tienen un formato inválido';
  }
  if (!name.trim() || name.trim().length > 100) {
    return 'El nombre es obligatorio y no puede superar los 100 caracteres';
  }
  if (description && description.length > 255) {
    return 'La descripción no puede superar los 255 caracteres';
  }
  if (
    !Number.isFinite(price) || price < 0 ||
    !Number.isInteger(stock) || stock < 0 ||
    !Number.isInteger(min_stock) || min_stock < 0
  ) {
    return 'El precio y los valores de stock no son válidos';
  }
  if (
    !Number.isInteger(category_id) || category_id <= 0 ||
    !Number.isInteger(provider_id) || provider_id <= 0
  ) {
    return 'La categoría y el proveedor deben ser válidos';
  }
  if (typeof image !== 'string') {
    return 'La imagen debe ser una cadena de texto';
  }
  if (image.length > 255) {
    return 'La imagen no puede superar los 255 caracteres';
  }
  return null;
};

exports.getProducts = async (req, res) => {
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
    return res.json({ success: true, data: products });
  } catch (error) {
    console.error('Error al obtener productos:', error);
    return res.status(500).json({
      success: false,
      message: 'Error al obtener los productos'
    });
  }
};

exports.getProductById = async (req, res) => {
  const { id } = req.params;
  if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
    return res.status(400).json({
      success: false,
      message: 'El ID debe ser un número válido'
    });
  }

  try {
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
    return res.json({ success: true, data: products[0] });
  } catch (error) {
    console.error('Error al obtener el producto:', error);
    return res.status(500).json({
      success: false,
      message: 'Error al obtener el producto'
    });
  }
};

exports.createProduct = async (req, res) => {
  const fields = getProductFields(req);
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: 'Debe cargar una imagen'
    });
  }

  const image = `/uploads/products/${req.file.filename}`;
  const validationError = validateProductFields({ ...fields, image });
  if (validationError) {
    return res.status(400).json({
      success: false,
      message: validationError
    });
  }

  try {
    const [categories] = await connection.query(
      'SELECT id FROM categories WHERE id = ?',
      [fields.category_id]
    );
    if (categories.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'La categoría seleccionada no existe'
      });
    }

    const [providers] = await connection.query(
      'SELECT id FROM providers WHERE id = ?',
      [fields.provider_id]
    );
    if (providers.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'El proveedor seleccionado no existe o está inactivo'
      });
    }

    const [result] = await connection.query(
      `INSERT INTO products
        (name, description, price, stock, min_stock, category_id, provider_id, image)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        fields.name.trim(),
        fields.description?.trim() || null,
        fields.price,
        fields.stock,
        fields.min_stock,
        fields.category_id,
        fields.provider_id,
        image
      ]
    );
    return res.status(201).json({
      success: true,
      message: 'Producto creado correctamente',
      id: result.insertId
    });
  } catch (error) {
    console.error('Error al crear producto:', error);
    return res.status(500).json({
      success: false,
      message: 'Error al crear el producto'
    });
  }
};

exports.updateProduct = async (req, res) => {
  const { id } = req.params;
  if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
    return res.status(400).json({
      success: false,
      message: 'El ID debe ser un número válido'
    });
  }

  const fields = getProductFields(req);
  try {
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

    const image = req.file
      ? `/uploads/products/${req.file.filename}`
      : (req.body.image?.trim() || products[0].image);
    const validationError = validateProductFields({ ...fields, image });
    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError
      });
    }

    const [categories] = await connection.query(
      'SELECT id FROM categories WHERE id = ?',
      [fields.category_id]
    );
    if (categories.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'La categoría seleccionada no existe'
      });
    }

    const [providers] = await connection.query(
      'SELECT id FROM providers WHERE id = ?',
      [fields.provider_id]
    );
    if (providers.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'El proveedor seleccionado no existe o está inactivo'
      });
    }

    await connection.query(
      `UPDATE products
       SET name = ?, description = ?, price = ?, stock = ?,
           min_stock = ?, category_id = ?, provider_id = ?, image = ?
       WHERE id = ?`,
      [
        fields.name.trim(),
        fields.description?.trim() || null,
        fields.price,
        fields.stock,
        fields.min_stock,
        fields.category_id,
        fields.provider_id,
        image,
        id
      ]
    );
    return res.json({
      success: true,
      message: 'Producto modificado correctamente'
    });
  } catch (error) {
    console.error('Error al modificar producto:', error);
    return res.status(500).json({
      success: false,
      message: 'Error al modificar el producto'
    });
  }
};

exports.deleteProduct = async (req, res) => {
  const { id } = req.params;
  if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
    return res.status(400).json({
      success: false,
      message: 'El ID debe ser un número válido'
    });
  }

  try {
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

    await connection.query(
      'UPDATE products SET active = FALSE WHERE id = ?',
      [id]
    );
    return res.json({
      success: true,
      message: 'Producto dado de baja correctamente'
    });
  } catch (error) {
    console.error('Error al dar de baja el producto:', error);
    return res.status(500).json({
      success: false,
      message: 'Error al dar de baja el producto'
    });
  }
};
