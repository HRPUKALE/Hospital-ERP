import { create } from 'zustand'
import { User } from '@/types/user'

interface EmergencyState {
  isEmergencyMode: boolean
  emergencyOverrideUser: User | null
  emergencyStartTime: Date | null
  emergencyPatientId: string | null
  emergencyReason: string | null
  enableEmergencyMode: (patientId: string, reason: string, user: User) => void
  disableEmergencyMode: () => void
}

export const useEmergencyStore = create<EmergencyState>((set) => ({
  isEmergencyMode: false,
  emergencyOverrideUser: null,
  emergencyStartTime: null,
  emergencyPatientId: null,
  emergencyReason: null,

  enableEmergencyMode: (patientId, reason, user) =>
    set({
      isEmergencyMode: true,
      emergencyPatientId: patientId,
      emergencyReason: reason,
      emergencyOverrideUser: user,
      emergencyStartTime: new Date(),
    }),

  disableEmergencyMode: () =>
    set({
      isEmergencyMode: false,
      emergencyOverrideUser: null,
      emergencyStartTime: null,
      emergencyPatientId: null,
      emergencyReason: null,
    }),
}))

