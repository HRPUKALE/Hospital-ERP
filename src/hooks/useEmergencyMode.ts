import { useEmergencyStore } from '@/store/emergencyStore'
import { useAuthStore } from '@/store/authStore'

export function useEmergencyMode() {
  const {
    isEmergencyMode,
    emergencyPatientId,
    emergencyReason,
    emergencyStartTime,
    enableEmergencyMode,
    disableEmergencyMode,
  } = useEmergencyStore()

  const user = useAuthStore((state) => state.user)

  const activateEmergency = (patientId: string, reason: string) => {
    if (!user) return
    enableEmergencyMode(patientId, reason, user)
    // Log emergency activation
    console.log('Emergency mode activated:', { patientId, reason, user: user.id })
  }

  const deactivateEmergency = () => {
    disableEmergencyMode()
    console.log('Emergency mode deactivated')
  }

  const getEmergencyDuration = (): number | null => {
    if (!emergencyStartTime) return null
    return Math.floor((Date.now() - emergencyStartTime.getTime()) / 1000 / 60) // minutes
  }

  return {
    isEmergencyMode,
    emergencyPatientId,
    emergencyReason,
    emergencyStartTime,
    activateEmergency,
    deactivateEmergency,
    getEmergencyDuration,
  }
}

