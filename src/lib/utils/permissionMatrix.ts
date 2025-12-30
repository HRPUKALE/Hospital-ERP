import { UserRole, Permission } from '@/types/user'

export const PERMISSION_MATRIX: Record<UserRole, Permission[]> = {
  'super-admin': [
    'view:all:hospitals',
    'manage:hospitals',
    'view:audit:logs',
    'configure:platform:settings',
    'view:reports',
    'manage:staff',
    'manage:users',
    'view:system:health',
    'manage:subscriptions',
  ],
  'hospital-admin': [
    'view:patient:demographics',
    'manage:staff',
    'configure:hospital:settings',
    'view:reports',
    'view:financial:reports',
    'process:billing',
    'manage:inventory',
    'manage:appointments',
    'manage:departments',
    'view:reports',
  ],
  'doctor': [
    'view:patient:assigned',
    'view:patient:department',
    'view:patient:full',
    'write:prescription',
    'order:lab',
    'order:radiology',
    'manage:appointments',
    'document:consultation',
    'emergency:override',
    'request:consultation',
    'approve:admission:discharge',
    'override:allergy:warning',
    'override:drug:interaction',
    'calculate:dose',
    'reconcile:medications',
    'generate:referral:letter',
    'generate:discharge:summary',
    'manage:problem:list',
    'order:blood:products',
    'approve:transfer',
  ],
  'nurse': [
    'view:patient:assigned',
    'view:patient:limited:emr',
    'update:vitals',
    'administer:medication',
    'document:basic:care',
    'update:patient:status',
  ],
  'receptionist': [
    'view:patient:demographics',
    'register:patient',
    'schedule:appointment',
    'manage:appointments',
    'process:billing',
    'update:contact:info',
    'generate:bills',
  ],
  'pharmacist': [
    'view:prescriptions:dispense',
    'view:patient:allergies',
    'manage:inventory',
    'dispense:medication',
    'check:drug:interactions',
  ],
  'lab-technician': [
    'view:test:orders',
    'view:patient:identification',
    'enter:test:results',
    'flag:critical:values',
    'manage:lab:equipment',
  ],
  'patient': [
    'view:own:medical:records',
    'book:own:appointments',
    'view:own:prescriptions',
    'view:own:lab:results',
    'pay:own:bills',
    'update:own:contact:info',
    'message:own:doctors',
  ],
}

export function hasPermission(role: UserRole, permission: Permission): boolean {
  return PERMISSION_MATRIX[role]?.includes(permission) ?? false
}

export function hasAnyPermission(role: UserRole, permissions: Permission[]): boolean {
  return permissions.some(permission => hasPermission(role, permission))
}

export function hasAllPermissions(role: UserRole, permissions: Permission[]): boolean {
  return permissions.every(permission => hasPermission(role, permission))
}

