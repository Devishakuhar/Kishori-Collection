import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

const PrivateRoute = () => {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-primary-600" />
      </div>
    )
  }

  // If not logged in, redirect to login but remember where they were going
  return user
    ? <Outlet />
    : <Navigate to="/login" state={{ from: location }} replace />
}

export default PrivateRoute
