import { faker } from '@faker-js/faker'
import { AuditLog, AuditAction, AuditEntity } from '@/types/audit'
import { getMockUsers } from './staffData'

let cachedAuditLogs: AuditLog[] | null = null

export function generateMockAuditLogs(count: number = 1000): AuditLog[] {
  if (cachedAuditLogs) {
    return cachedAuditLogs
  }

  const logs: AuditLog[] = []
  const users = getMockUsers()
  const entities: AuditEntity[] = ['PATIENT', 'PRESCRIPTION', 'LAB_RESULT', 'BILL', 'APPOINTMENT', 'USER', 'SYSTEM']
  const actionsMap: Record<AuditEntity, AuditAction[]> = {
    PATIENT: ['CREATE', 'VIEW', 'UPDATE', 'DELETE', 'EXPORT'],
    PRESCRIPTION: ['CREATE', 'VIEW', 'UPDATE', 'DELETE'],
    LAB_RESULT: ['CREATE', 'VIEW', 'UPDATE', 'EXPORT'],
    BILL: ['CREATE', 'VIEW', 'UPDATE', 'DELETE', 'PRINT'],
    APPOINTMENT: ['CREATE', 'VIEW', 'UPDATE', 'DELETE'],
    EMR: ['CREATE', 'VIEW', 'UPDATE', 'EXPORT'],
    USER: ['CREATE', 'VIEW', 'UPDATE', 'DELETE', 'LOGIN', 'LOGOUT'],
    SYSTEM: ['VIEW', 'UPDATE'],
  }

  for (let i = 0; i < count; i++) {
    const user = faker.helpers.arrayElement(users)
    const entity = faker.helpers.arrayElement(entities)
    const action = faker.helpers.arrayElement(actionsMap[entity])
    const timestamp = faker.date.recent({ days: 90 })
    
    logs.push({
      id: `audit-${Date.now()}-${i}`,
      timestamp,
      userId: user.id,
      userName: user.name,
      userRole: user.role,
      action,
      entity,
      entityId: `${entity.toLowerCase()}-${faker.number.int({ min: 1, max: 1000 })}`,
      patientId: entity === 'PATIENT' || entity === 'PRESCRIPTION' || entity === 'LAB_RESULT' || entity === 'BILL'
        ? `patient-${faker.number.int({ min: 1, max: 100 })}`
        : undefined,
      details: faker.helpers.arrayElement([
        `Created new ${entity.toLowerCase()} record`,
        `Updated ${entity.toLowerCase()} information`,
        `Viewed ${entity.toLowerCase()} details`,
        `Deleted ${entity.toLowerCase()} record`,
        `Exported ${entity.toLowerCase()} data`,
        `Printed ${entity.toLowerCase()} document`,
        `Logged into system`,
        `Logged out of system`,
      ]),
      ipAddress: faker.internet.ip(),
      deviceInfo: faker.helpers.arrayElement([
        'Chrome 120.0 on Windows',
        'Firefox 121.0 on macOS',
        'Safari 17.0 on macOS',
        'Edge 120.0 on Windows',
        'Mobile Safari on iOS',
      ]),
      emergencyOverride: faker.datatype.boolean({ probability: 0.05 }),
      beforeValue: action === 'UPDATE' ? faker.helpers.maybe(() => ({ old: 'value' }), { probability: 0.3 }) : undefined,
      afterValue: action === 'UPDATE' || action === 'CREATE' ? faker.helpers.maybe(() => ({ new: 'value' }), { probability: 0.3 }) : undefined,
      hospitalId: user.hospitalId,
    })
  }

  // Sort by timestamp descending
  logs.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
  
  cachedAuditLogs = logs
  return logs
}

export function getMockAuditLogs(): AuditLog[] {
  if (!cachedAuditLogs) {
    cachedAuditLogs = generateMockAuditLogs()
  }
  return cachedAuditLogs || []
}

export function clearAuditCache(): void {
  cachedAuditLogs = null
}

