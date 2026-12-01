import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import AdminLayout from '../layouts/AdminLayout'

export default function AdminRoute() {
  const { user, loading } = useAuth()

  if (loading) return <p className="p-8 text-muted">Loading...</p>

  if (!user) return <Navigate to="/login" state={{ from: '/admin' }} replace />

  if (user.role !== 'admin') {
    return (
      <div className="p-8">
        <p className="text-muted">You do not have access to this page.</p>
        <Link to="/" className="mt-4 inline-block underline">
          Back to shop
        </Link>
      </div>
    )
  }

  return <AdminLayout />
}