import { Navigate } from 'react-router-dom'
import { usePermissions } from '@/hooks/usePermissions'

export function RoleBasedRedirect() {
  const { role } = usePermissions()

  // Patients go to their portal, others to dashboard
  if (role === 'patient') {
    return <Navigate to="/patient-portal" replace />
  }

  // Charge nurses go to their assignment dashboard
  if (role === 'charge-nurse') {
    return <Navigate to="/charge-nurse/dashboard" replace />
  }

  return <Navigate to="/dashboard" replace />
}

