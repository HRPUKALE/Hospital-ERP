import { useMemo } from 'react'
import { useAuthStore } from '@/store/authStore'
import { Permission, UserRole } from '@/types/user'
import { hasPermission, hasAnyPermission, hasAllPermissions } from '@/lib/utils/permissionMatrix'

export function usePermissions() {
  const user = useAuthStore((state) => state.user)

  const role: UserRole | null = user?.role ?? null
  const permissions: Permission[] = useMemo(
    () => user?.permissions ?? [],
    [user]
  )

  const checkPermission = (permission: Permission): boolean => {
    if (!role) return false
    return hasPermission(role, permission)
  }

  const checkAnyPermission = (permissionList: Permission[]): boolean => {
    if (!role) return false
    return hasAnyPermission(role, permissionList)
  }

  const checkAllPermissions = (permissionList: Permission[]): boolean => {
    if (!role) return false
    return hasAllPermissions(role, permissionList)
  }

  return {
    role,
    permissions,
    checkPermission,
    checkAnyPermission,
    checkAllPermissions,
    isSuperAdmin: role === 'super-admin',
    isHospitalAdmin: role === 'hospital-admin',
    isDoctor: role === 'doctor',
    isNurse: role === 'nurse',
    isReceptionist: role === 'receptionist',
    isPharmacist: role === 'pharmacist',
    isLabTechnician: role === 'lab-technician',
    isPatient: role === 'patient',
  }
}

