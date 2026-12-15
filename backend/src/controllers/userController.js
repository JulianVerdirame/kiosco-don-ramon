const userModel = require('../models/userModel');

const jwt = require('jsonwebtoken');

exports.register = async (req, res) => {

  const { username, password, name, role } = req.body;

  try {
    const id = await userModel.create(username, password, name, role);
    res.status(201).json({ message: 'Usuario registrado exitosamente', id });
  } 
  catch (error) {
    res.status(500).json({ message: 'Error al registrar el usuario', error: error.message });
  }
}

exports.login = async (req, res) => {
  const { username, password } = req.body;

  try {
    const user = await userModel.authenticateUser(username, password);
    if (!user) {
      return res.status(401).json({ message: 'Credenciales inválidas' });
    }

    const token = jwt.sign(user, process.env.JWT_SECRET, { expiresIn: '1h' });
    res.json({ success: true, message: 'Login exitoso', token, user });
  } 
  catch (error) {
    res.status(500).json({ success: false, message: 'Error al iniciar sesión', error: error.message });
  }
}

exports.getUsers = async (req, res) => {
  try {
    const users = await userModel.getUsers();
    return res.status(200).json(users);
  } catch (error) {
    return res.status(500).json({ message: 'Error al obtener los usuarios', error: error.message });
  }
}

exports.getUserById = async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({ message: 'ID de usuario inválido' });
  }

  try {
    const user = await userModel.getUserById(id);
    if (!user) {
      return res.status(404).json({ message: 'Usuario no encontrado' });
    }
    return res.status(200).json(user);
  } catch (error) {
    return res.status(500).json({ message: 'Error al obtener el usuario', error: error.message });
  }
}

exports.updateUser = async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({ message: 'ID de usuario inválido' });
  }

  if (req.user.role !== 'admin'){
    if (id != req.user.id) {
      return res.status(403).json({ message: 'No tiene permiso para actualizar este usuario' });
    } 
  }

  const { username, password, name, role, active } = req.body;
  const fields = { username, password, name, role, active };
  for (const field of Object.keys(fields)) {
    if (fields[field] === undefined) {
      delete fields[field];
    }
  }

  if (Object.keys(fields).length === 0) {
    return res.status(400).json({ message: 'Debe indicar al menos un campo para actualizar' });
  }

  try {
    const updated = await userModel.update(id, fields);
    if (!updated) {
      return res.status(404).json({ message: 'Usuario no encontrado' });
    }
    return res.status(200).json({ message: 'Usuario actualizado exitosamente' });
  } catch (error) {
    return res.status(500).json({ message: 'Error al actualizar el usuario', error: error.message });
  }
}

exports.deleteUser = async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({ message: 'ID de usuario inválido' });
  }

  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'No tiene permiso para eliminar usuarios' });
  }

  try {
    const deleted = await userModel.delete(id);
    if (!deleted) {
      return res.status(404).json({ message: 'Usuario no encontrado' });
    }
    return res.status(200).json({ message: 'Usuario eliminado exitosamente' });
  } catch (error) {
    return res.status(500).json({ message: 'Error al eliminar el usuario', error: error.message });
  }
}