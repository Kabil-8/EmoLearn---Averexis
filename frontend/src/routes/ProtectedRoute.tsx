import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'

// Spinner shown while auth state is loading
const Spinner = () => (
  <div className="min-h-screen flex items-center justify-center bg-surface-base">
    <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
  </div>
)

export default function ProtectedRoute() {
  const { isAuthenticated, isLoading } = useAuth()
  if (isLoading) return <Spinner />
  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />
}
