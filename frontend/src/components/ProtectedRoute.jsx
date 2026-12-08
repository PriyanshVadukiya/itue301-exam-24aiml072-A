import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute({ children, requiredRole, role }) {
  const auth = useAuth()
  const { token } = auth
  const required = requiredRole || role

  if (!token) return <Navigate to="/" replace />
  if (required === 'agent' && auth.role !== 'agent') {
    return <Navigate to="/my-parcels" replace />
  }

  return children
}
