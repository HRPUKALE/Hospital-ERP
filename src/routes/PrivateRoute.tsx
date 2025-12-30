import { Navigate, useLocation } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import { LoadingSpinner } from '@/components/shared/LoadingSpinner'

export function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading, user } = useAuthStore()
  const location = useLocation()

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (!isAuthenticated) {
    // Check if user was a Super Admin based on the previous route or stored preference
    // If coming from superadmin-login or if user was super-admin, redirect to superadmin-login
    const wasSuperAdmin = user?.role === 'super-admin' || 
                          location.pathname.includes('superadmin') ||
                          localStorage.getItem('last_user_role') === 'super-admin'
    
    // Store the role before clearing (if available)
    if (user?.role) {
      localStorage.setItem('last_user_role', user.role)
    }
    
    return <Navigate to={wasSuperAdmin ? '/superadmin-login' : '/login'} replace />
  }

  // Clear the stored role on successful authentication
  if (user?.role) {
    localStorage.setItem('last_user_role', user.role)
  }

  return <>{children}</>
}

