import { UserRole } from './user'

export type AuditAction = 'VIEW' | 'CREATE' | 'UPDATE' | 'DELETE' | 'PRINT' | 'EXPORT' | 'LOGIN' | 'LOGOUT'
export type AuditEntity = 'PATIENT' | 'PRESCRIPTION' | 'LAB_RESULT' | 'BILL' | 'APPOINTMENT' | 'EMR' | 'USER' | 'SYSTEM'

export interface AuditLog {
  id: string
  timestamp: Date
  userId: string
  userName: string
  userRole: UserRole
  action: AuditAction
  entity: AuditEntity
  entityId: string
  patientId?: string
  details: string
  ipAddress: string
  deviceInfo: string
  emergencyOverride: boolean
  beforeValue?: any
  afterValue?: any
  hospitalId?: string
}

