import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { useEmergencyStore } from '@/store/emergencyStore'
import { EmergencyOverridePanel } from '@/components/medical/EmergencyOverridePanel'

describe('Emergency Override', () => {
  beforeEach(() => {
    // Reset emergency store
    useEmergencyStore.getState().disableEmergencyMode()
  })

  it('should allow emergency mode activation', () => {
    const { activateEmergency } = useEmergencyStore.getState()
    const mockUser = {
      id: 'test-user',
      name: 'Test User',
      email: 'test@test.com',
      role: 'doctor' as const,
      permissions: [],
      mfaEnabled: false,
    }

    activateEmergency('patient-123', 'Test emergency', mockUser)

    expect(useEmergencyStore.getState().isEmergencyMode).toBe(true)
    expect(useEmergencyStore.getState().emergencyPatientId).toBe('patient-123')
  })

  it('should disable emergency mode', () => {
    const { activateEmergency, disableEmergencyMode } = useEmergencyStore.getState()
    const mockUser = {
      id: 'test-user',
      name: 'Test User',
      email: 'test@test.com',
      role: 'doctor' as const,
      permissions: [],
      mfaEnabled: false,
    }

    activateEmergency('patient-123', 'Test', mockUser)
    disableEmergencyMode()

    expect(useEmergencyStore.getState().isEmergencyMode).toBe(false)
  })
})

