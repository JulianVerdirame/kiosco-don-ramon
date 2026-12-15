const connection = require('../db');

const bcrypt = require('bcrypt');


exports.create = async (username, password, name, role) => {
  const hashedPassword = await bcrypt.hash(password, 10);
  try {
    const [result] = await connection.execute(
      'INSERT INTO users (username, password, name, role) VALUES (?, ?, ?, ?)',
      [username, hashedPassword, name, role]
    );
    return result.insertId;
  } 
  catch (error) {
    throw new Error('Error al crear el usuario');
  }
}

exports.getUsers = async () => {
  try {
    const [users] = await connection.execute(
      'SELECT id, username, name, role, active FROM users'
    );
    return users;
  } catch (error) {
    throw new Error(error.message);
  }
}

exports.getUserById = async (id) => {
  try {
    const [users] = await connection.execute(
      'SELECT id, username, name, role, active FROM users WHERE id = ?',
      [id]
    );
    return users[0] || null;
  } catch (error) {
    throw new Error('Error al obtener el usuario');
  }
}

exports.update = async (id, fields) => {
  const allowedFields = ['username', 'password', 'name', 'role', 'active'];
  const updates = [];
  const values = [];

  for (const field of allowedFields) {
    if (Object.prototype.hasOwnProperty.call(fields, field)) {
      const value = field === 'password'
        ? await bcrypt.hash(fields[field], 10)
        : fields[field];
      updates.push(`${field} = ?`);
      values.push(value);
    }
  }

  if (updates.length === 0) {
    return false;
  }

  try {
    const [result] = await connection.execute(
      `UPDATE users SET ${updates.join(', ')} WHERE id = ?`,
      [...values, id]
    );

    if (result.affectedRows > 0) {
      return true;
    }

    const [users] = await connection.execute(
      'SELECT id FROM users WHERE id = ?',
      [id]
    );
    return users.length > 0;
  } catch (error) {
    throw new Error('Error al actualizar el usuario');
  }
}

exports.delete = async (id) => {
  try {
    const [result] = await connection.execute(
      'DELETE FROM users WHERE id = ?',
      [id]
    );
    return result.affectedRows > 0;
  } catch (error) {
    throw new Error('Error al eliminar el usuario');
  }
}

exports.authenticateUser = async (username, password) => {
  try {
    const [user] = await connection.query(
      'SELECT * FROM users WHERE username = ?',
      [username]
    );
    if (user.length == 1) {
      const isPasswordValid = await bcrypt.compare(password, user[0].password);  
      if (isPasswordValid) {
        return {
          id: user[0].id,
          username: user[0].username,
          name: user[0].name,
          role: user[0].role
        };
      }
    }
    else return null;
  } 
  catch (error) {
    throw new Error('Error al autenticar el usuario');
  }
}