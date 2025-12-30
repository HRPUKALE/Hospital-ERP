import { useCallback } from 'react'
import { useAuthStore } from '@/store/authStore'
import { useEmergencyStore } from '@/store/emergencyStore'
import { logAuditEvent } from '@/lib/utils/auditLogger'
import { AuditAction, AuditEntity } from '@/types/audit'

export function useAuditLog() {
  const user = useAuthStore((state) => state.user)
  const isEmergencyMode = useEmergencyStore((state) => state.isEmergencyMode)

  const logEvent = useCallback(
    (
      action: AuditAction,
      entity: AuditEntity,
      entityId: string,
      details: string,
      beforeValue?: any,
      afterValue?: any,
      patientId?: string
    ) => {
      if (!user) return

      const log = logAuditEvent(
        action,
        entity,
        entityId,
        user,
        details,
        beforeValue,
        afterValue,
        patientId
      )

      // Mark as emergency override if in emergency mode
      if (isEmergencyMode) {
        // This would be handled in the audit logger
      }
    },
    [user, isEmergencyMode]
  )

  return { logEvent }
}

