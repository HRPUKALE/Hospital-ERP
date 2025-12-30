import { AuditLog, AuditAction, AuditEntity } from '@/types/audit'
import { User } from '@/types/user'

import { getMockAuditLogs } from '@/services/mock/auditData'

// Initialize with mock data if empty
let auditLogs: AuditLog[] = getMockAuditLogs().slice(0, 500) // Start with 500 mock logs

export function logAuditEvent(
  action: AuditAction,
  entity: AuditEntity,
  entityId: string,
  user: User,
  details: string,
  beforeValue?: any,
  afterValue?: any,
  patientId?: string
): void {
  const log: AuditLog = {
    id: `audit-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    timestamp: new Date(),
    userId: user.id,
    userName: user.name,
    userRole: user.role,
    action,
    entity,
    entityId,
    patientId,
    details,
    ipAddress: typeof window !== 'undefined' ? '127.0.0.1' : 'unknown',
    deviceInfo: typeof window !== 'undefined' ? navigator.userAgent : 'unknown',
    emergencyOverride: false, // Will be set by emergency store
    beforeValue,
    afterValue,
    hospitalId: user.hospitalId,
  }

  auditLogs.push(log)

  // In production, this would send to backend
  console.log('Audit Log:', log)

  // Keep only last 1000 logs in memory
  if (auditLogs.length > 1000) {
    auditLogs = auditLogs.slice(-1000)
  }
}

export function getAuditLogs(
  filters?: {
    userId?: string
    userRole?: string
    action?: AuditAction
    entity?: AuditEntity
    patientId?: string
    startDate?: Date
    endDate?: Date
    hospitalId?: string
  }
): AuditLog[] {
  let filtered = [...auditLogs]

  if (filters) {
    if (filters.userId) {
      filtered = filtered.filter(log => log.userId === filters.userId)
    }
    if (filters.userRole) {
      filtered = filtered.filter(log => log.userRole === filters.userRole)
    }
    if (filters.action) {
      filtered = filtered.filter(log => log.action === filters.action)
    }
    if (filters.entity) {
      filtered = filtered.filter(log => log.entity === filters.entity)
    }
    if (filters.patientId) {
      filtered = filtered.filter(log => log.patientId === filters.patientId)
    }
    if (filters.startDate) {
      filtered = filtered.filter(log => log.timestamp >= filters.startDate!)
    }
    if (filters.endDate) {
      filtered = filtered.filter(log => log.timestamp <= filters.endDate!)
    }
    if (filters.hospitalId) {
      filtered = filtered.filter(log => log.hospitalId === filters.hospitalId)
    }
  }

  return filtered.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
}

export function clearAuditLogs(): void {
  auditLogs = []
}

// Export for testing
export function getAuditLogsCount(): number {
  return auditLogs.length
}

