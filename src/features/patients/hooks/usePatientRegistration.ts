import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { patientService } from '@/services/mock/patientService'
import { Patient } from '@/types/patient'
import { generateUHD, calculateAge } from '@/lib/utils'
import { useAuditLog } from '@/hooks/useAuditLog'
import toast from 'react-hot-toast'

export function usePatientRegistration() {
  const queryClient = useQueryClient()
  const { logEvent } = useAuditLog()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const registerPatient = useMutation({
    mutationFn: async (patientData: Partial<Patient>): Promise<Patient> => {
      setIsSubmitting(true)
      try {
        const newPatient = await patientService.create({
          ...patientData,
          uhd: generateUHD(),
        } as Patient)
        return newPatient
      } finally {
        setIsSubmitting(false)
      }
    },
    onSuccess: (patient) => {
      queryClient.invalidateQueries({ queryKey: ['patients'] })
      logEvent('CREATE', 'PATIENT', patient.id, 'Patient registered', undefined, undefined, patient.id)
      toast.success('Patient registered successfully')
    },
    onError: (error) => {
      toast.error('Registration failed')
      console.error(error)
    },
  })

  return {
    registerPatient: registerPatient.mutate,
    isSubmitting: isSubmitting || registerPatient.isPending,
  }
}

