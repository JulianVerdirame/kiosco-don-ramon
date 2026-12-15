import { useEffect, useState } from 'react';
import { Alert, Badge, Button, Card, Modal as BootstrapModal, Table } from 'react-bootstrap';
import { Users } from 'lucide-react';
import UserForm from './UserForm';
import { TitleCard } from '../../components/common/TitleCard';
import {
  createUser,
  deleteUser,
  getUsers,
  updateUser,
} from '../../services/userService';
import Modal from '../../components/common/InventoryModal';

export const UserList = () => {
  const [users, setUsers] = useState([]);
  const [editing, setEditing] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [notice, setNotice] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getUsers()
      .then(setUsers)
      .catch((requestError) => {
        setNotice({ variant: 'danger', text: requestError.message });
      })
      .finally(() => setLoading(false));
  }, []);

  const refresh = async () => {
    const result = await getUsers();
    setUsers(result);
  };

  const handleSave = async (values) => {
    setLoading(true);
    try {
      if (editing === 'new') await createUser(values);
      else await updateUser(editing.id, values);
      await refresh();
      setEditing(null);
      setNotice({ variant: 'success', text: 'Usuario guardado correctamente' });
    } 
    catch (requestError) {
      setNotice({ variant: 'danger', text: requestError.message });
      throw requestError;
    } 
    finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    setLoading(true);
    try {
      await deleteUser(toDelete.id);
      await refresh();
      setNotice({ variant: 'success', text: 'Usuario desactivado correctamente' });
    } 
    catch (requestError) {
      setNotice({ variant: 'danger', text: requestError.message });
    } 
    finally {
      setLoading(false);
      setToDelete(null);
    }
  };

  return (
    <div className="container-fluid p-4 bg-light min-vh-100">
      <TitleCard
        title="Usuarios"
        subtitle="Administrá las cuentas y los permisos del sistema"
        icon={Users}
        textButton="+ Nuevo usuario"
        funcButton={() => setEditing('new')}
      />

      {notice && (
        <Alert
          variant={notice.variant}
          dismissible
          onClose={() => setNotice(null)}
          className="mb-3"
        >
          {notice.text}
        </Alert>
      )}
      <Card className="border-0 shadow-sm rounded-4 overflow-hidden">
        <Card.Body className="p-0">
            <Table hover responsive className="align-middle mb-0">
              <thead className="table-secondary">
                <tr>
                  <th className="ps-3">Nombre</th>
                  <th>Usuario</th>
                  <th>Rol</th>
                  <th>Estado</th>
                  <th className="text-end pe-3">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id}>
                    <td className="ps-3">
                      <strong>{user.name}</strong>
                    </td>
                    <td>{user.username}</td>
                    <td>
                      <Badge bg={user.role === 'admin' ? 'primary' : 'secondary'}>
                        {user.role === 'admin' ? 'Administrador' : 'Empleado'}
                      </Badge>
                    </td>
                    <td>
                      <Badge bg={user.active ? 'success' : 'secondary'}>
                        {user.active ? 'Activo' : 'Inactivo'}
                      </Badge>
                    </td>
                    <td className="text-end pe-3">
                      <div className="d-flex justify-content-end gap-2">
                        <Button
                          variant="outline-success"
                          size="sm"
                          onClick={() => setEditing(user)}
                        >
                          Editar
                        </Button>
                        {user.active && (
                          <Button
                            variant="outline-danger"
                            size="sm"
                            onClick={() => setToDelete(user)}
                          >
                            Desactivar
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {!users.length && (
                  <tr>
                    <td colSpan={5} className="text-center text-muted py-5">
                      {loading ? 'Cargando usuarios...' : 'No hay usuarios cargados'}
                    </td>
                  </tr>
                )}
              </tbody>
            </Table>
        </Card.Body>
      </Card>

      {editing && (
        <Modal title={editing === 'new' ? 'Nuevo usuario' : 'Editar usuario'} onClose={() => setEditing(null)}>
          <UserForm
            initial={editing === 'new' ? undefined : editing}
            onSubmit={handleSave}
            onCancel={() => setEditing(null)}
            submitting={loading}
          />
        </Modal>
      )}

      <BootstrapModal
        show={toDelete !== null}
        onHide={() => setToDelete(null)}
        centered
      >
        <BootstrapModal.Header closeButton>
          <BootstrapModal.Title>Desactivar usuario</BootstrapModal.Title>
        </BootstrapModal.Header>
        <BootstrapModal.Body>
          ¿Estás seguro de desactivar al usuario <strong>{toDelete?.name}</strong>?
        </BootstrapModal.Body>
        <BootstrapModal.Footer>
          <Button variant="secondary" onClick={() => setToDelete(null)}>
            No
          </Button>
          <Button variant="danger" onClick={handleDelete} disabled={loading}>
            {loading ? 'Desactivando...' : 'Sí'}
          </Button>
        </BootstrapModal.Footer>
      </BootstrapModal>
    </div>
  );
}
