import { useEffect, useState } from 'react'
import AuthContext from './authContext'
import { authenticateUser, getUserById } from '../services/userService'

const SESSION_KEY = 'kiosco-don-ramon:userId'
const TOKEN_KEY = 'token'

// Elimina solo las credenciales; no borra los datos locales de otros módulos.
function clearSession() {
  localStorage.removeItem(SESSION_KEY);
  localStorage.removeItem(TOKEN_KEY);
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [authError, setAuthError] = useState(null)

  // Al recargar, valida con la API que el token y el usuario sigan siendo válidos.
  useEffect(() => {
    async function restoreSession() {
      const userId = localStorage.getItem(SESSION_KEY)
      const token = localStorage.getItem(TOKEN_KEY)

      if (!userId || !token) {
        clearSession()
        setAuthLoading(false)
        return
      }

      try {
        // El token se adjunta automáticamente a esta petición desde apiClient.
        const currentUser = await getUserById(userId)
        if (currentUser?.active) {
          setUser(currentUser)
        } else {
          clearSession()
        }
      } catch (error) {
        // Una sesión rechazada o un usuario inexistente ya no se puede restaurar.
        if ([401, 404].includes(error.status)) {
          clearSession()
        } else {
          // Si falla la conexión, conserva las credenciales para poder reintentar.
          setAuthError(`No se pudo validar la sesión: ${error.message}`)
        }
      } finally {
        // Ya terminó la validación inicial, haya sido exitosa o no.
        setAuthLoading(false)
      }
    }

    restoreSession()
  }, [])

  async function login(username, password) {
    // La API valida las credenciales y devuelve el JWT junto con los datos del usuario.
    const { token, user: authenticatedUser } = await authenticateUser(username, password)
    // El token se usa en las siguientes peticiones protegidas; el ID permite restaurar el usuario.
    localStorage.setItem(TOKEN_KEY, token)
    localStorage.setItem(SESSION_KEY, String(authenticatedUser.id))
    setUser(authenticatedUser)
    setAuthError(null)
    return true
  }

  function logout() {
    // Quita la sesión del navegador y del estado compartido de React.
    clearSession()
    setUser(null)
    setAuthError(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, authLoading, authError }}>
      {children}
    </AuthContext.Provider>
  )
}
