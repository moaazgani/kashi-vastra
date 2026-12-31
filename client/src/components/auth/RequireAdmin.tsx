import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import useAuth from '../../hooks/useAuth'

interface RequireAdminProps {
  children: ReactNode
}

export default function RequireAdmin({ children }: RequireAdminProps) {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <p className="py-12 text-center text-[var(--warm)]" role="status">
        Checking admin access...
      </p>
    )
  }

  if (user === null) {
    return <Navigate to="/login" replace />
  }

  if (user.role !== 'ADMIN') {
    return <Navigate to="/" replace />
  }

  return children
}
