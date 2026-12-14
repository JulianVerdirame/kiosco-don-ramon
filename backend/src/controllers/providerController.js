const connection = require('../db');

const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

exports.getProviders = async (req, res) => {
  try {
    const [providers] = await connection.query(
      'SELECT * FROM providers ORDER BY id ASC'
    );
    return res.json({ success: true, data: providers });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: 'Error al obtener los proveedores'
    });
  }
};

exports.getProviderById = async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({
      success: false,
      message: 'El ID del proveedor no es válido'
    });
  }

  try {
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
    return res.json({ success: true, data: providers[0] });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: 'Error al obtener el proveedor'
    });
  }
};

exports.createProvider = async (req, res) => {
  const { name, phone, email } = req.body;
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
  if (!name.trim() || !phone.trim() || !email.trim()) {
    return res.status(400).json({
      success: false,
      message: 'Todos los campos son obligatorios'
    });
  }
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
  if (!isValidEmail(email.trim())) {
    return res.status(400).json({
      success: false,
      message: 'El correo electrónico no es válido'
    });
  }

  try {
    const [result] = await connection.query(
      'INSERT INTO providers (name, phone, email) VALUES (?, ?, ?)',
      [name.trim(), phone.trim(), email.trim()]
    );
    return res.status(201).json({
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
    return res.status(500).json({
      success: false,
      message: 'Error al crear el proveedor'
    });
  }
};

exports.updateProvider = async (req, res) => {
  const id = Number(req.params.id);
  const { name, phone, email } = req.body;
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({
      success: false,
      message: 'El ID del proveedor no es válido'
    });
  }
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
  if (!name.trim() || !phone.trim() || !email.trim()) {
    return res.status(400).json({
      success: false,
      message: 'Todos los campos son obligatorios'
    });
  }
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
  if (!isValidEmail(email.trim())) {
    return res.status(400).json({
      success: false,
      message: 'El correo electrónico no es válido'
    });
  }

  try {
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
      'UPDATE providers SET name = ?, phone = ?, email = ? WHERE id = ?',
      [name.trim(), phone.trim(), email.trim(), id]
    );
    return res.json({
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
    return res.status(500).json({
      success: false,
      message: 'Error al actualizar el proveedor'
    });
  }
};

exports.deleteProvider = async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({
      success: false,
      message: 'El ID del proveedor no es válido'
    });
  }

  try {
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

    await connection.query('DELETE FROM providers WHERE id = ?', [id]);
    return res.json({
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
    return res.status(500).json({
      success: false,
      message: 'Error al eliminar el proveedor'
    });
  }
};
