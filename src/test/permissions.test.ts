import { describe, it, expect } from 'vitest'
import { hasPermission } from '@/lib/utils/permissionMatrix'
import { UserRole } from '@/types/user'

describe('Permission System', () => {
  it('should grant correct permissions to doctors', () => {
    expect(hasPermission('doctor', 'view:patient:full')).toBe(true)
    expect(hasPermission('doctor', 'write:prescription')).toBe(true)
    expect(hasPermission('doctor', 'order:lab')).toBe(true)
    expect(hasPermission('doctor', 'manage:hospitals')).toBe(false)
  })

  it('should restrict receptionist access', () => {
    expect(hasPermission('receptionist', 'view:patient:demographics')).toBe(true)
    expect(hasPermission('receptionist', 'view:patient:full')).toBe(false)
    expect(hasPermission('receptionist', 'write:prescription')).toBe(false)
  })

  it('should grant super admin all permissions', () => {
    expect(hasPermission('super-admin', 'view:all:hospitals')).toBe(true)
    expect(hasPermission('super-admin', 'manage:hospitals')).toBe(true)
    expect(hasPermission('super-admin', 'view:audit:logs')).toBe(true)
  })
})

