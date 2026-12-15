import api from './apiClient';

function mapUser(user) {
  return {
    id: Number(user.id),
    username: user.username,
    name: user.name,
    role: user.role === 'employee' ? 'empleado' : user.role,
    active: Boolean(user.active),
  };
}

function normalizeUserData(data, isUpdate = false) {
  const username = String(data.username ?? '').trim();
  const name = String(data.name ?? '').trim();
  const role = data.role === 'employee' ? 'empleado' : String(data.role ?? '').trim();
  const password = String(data.password ?? '');

  if (!username) throw new Error('El nombre de usuario es obligatorio');
  if (!name) throw new Error('El nombre es obligatorio');
  if (!['admin', 'empleado'].includes(role)) {
    throw new Error('El rol debe ser administrador o empleado');
  }
  if (!isUpdate && !password.trim()) {
    throw new Error('La contraseña es obligatoria');
  }

  const clean = { username, name, role };
  if (password.trim()) clean.password = password;
  if (data.active !== undefined) clean.active = Boolean(data.active);
  return clean;
}

async function validateUniqueUsername(username, currentId = null) {
  const users = await getUsers();
  const repeated = users.some(
    (user) =>
      user.id !== Number(currentId) &&
      user.username.toLowerCase() === username.toLowerCase()
  );

  if (repeated) {
    throw new Error('Ya existe un usuario con ese nombre de usuario');
  }
}

export async function getUsers() {
  const { data: users } = await api.get('/users');
  if (!Array.isArray(users)) {
    throw new Error('La respuesta del servidor no contiene una lista de usuarios');
  }
  return users.map(mapUser);
}

export async function getUserById(id) {
  try {
    const { data: user } = await api.get(`/users/${id}`);
    return mapUser(user);
  } catch (error) {
    if (error.status === 404) return null;
    throw error;
  }
}

export async function createUser(data) {
  const clean = normalizeUserData(data);
  await validateUniqueUsername(clean.username);

  const { data: result } = await api.post('/users/register', clean);

  return mapUser({
    ...clean,
    id: result.id,
    active: true,
  });
}

export async function updateUser(id, data) {
  const clean = normalizeUserData(data, true);
  await validateUniqueUsername(clean.username, id);

  await api.patch(`/users/${id}`, clean);

  return getUserById(id);
}

export async function deleteUser(id) {
  const users = await getUsers();
  const currentUser = users.find((user) => user.id === Number(id));

  if (!currentUser) throw new Error('El usuario no existe');
  if (!currentUser.active) throw new Error('El usuario ya está inactivo');

  const activeAdmins = users.filter(
    (user) => user.active && user.role === 'admin'
  );
  if (currentUser.role === 'admin' && activeAdmins.length === 1) {
    throw new Error('No se puede desactivar al único administrador activo');
  }

  await api.patch(`/users/${id}`, { active: false });
}

export async function authenticateUser(username, password) {
  const { data: result } = await api.post('/users/login', {
    username: String(username ?? '').trim(),
    password: String(password ?? ''),
  });

  if (!result?.token || !result.user) {
    throw new Error('La respuesta de inicio de sesión no es válida');
  }

  return {
    token: result.token,
    user: mapUser({ ...result.user, active: true }),
  };
}
