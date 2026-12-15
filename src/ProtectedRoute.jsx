import { useAuth } from './hooks/useAuth'
import { Navigate } from 'react-router-dom'
import { Alert } from 'react-bootstrap'


export const ProtectedRoute = ({ children }) => {
    const { user, authLoading, authError } = useAuth()

    if (authLoading) return null
    if (authError) {
        return <Alert variant="danger" className="m-4">{authError}</Alert>
    }

    return user ? children : <Navigate to="/login" replace />
}