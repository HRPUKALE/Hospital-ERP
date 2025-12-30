import { Navigate } from 'react-router-dom'
import { usePermissions } from '@/hooks/usePermissions'
import { UserRole } from '@/types/user'

interface RoleRouteProps {
  children: React.ReactNode
  allowedRoles: UserRole[]
}

export function RoleRoute({ children, allowedRoles }: RoleRouteProps) {
  const { role } = usePermissions()

  if (!role || !allowedRoles.includes(role)) {
    // Redirect patients to their portal, others to dashboard
    const redirectTo = role === 'patient' ? '/patient-portal' : '/dashboard'
    return <Navigate to={redirectTo} replace />
  }

  return <>{children}</>
}

