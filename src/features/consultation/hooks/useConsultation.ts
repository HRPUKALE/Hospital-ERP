import { useState, useEffect } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Consultation, SOAPNotes, PrescriptionItem, LabTestOrder } from '@/types/medical'
import { useAuthStore } from '@/store/authStore'
import { useAuditLog } from '@/hooks/useAuditLog'
import toast from 'react-hot-toast'

// Mock consultation service
const saveConsultation = async (consultation: Partial<Consultation>): Promise<Consultation> => {
  await new Promise(resolve => setTimeout(resolve, 500))
  return {
    id: `consult-${Date.now()}`,
    patientId: consultation.patientId!,
    doctorId: consultation.doctorId!,
    doctorName: 'Dr. Smith',
    hpi: consultation.hpi || {
      onset: 'Gradual',
      duration: '',
      course: 'Progressive',
      severity: '',
      aggravatingFactors: [],
      relievingFactors: [],
      associatedSymptoms: [],
    },
    physicalExam: consultation.physicalExam || {
      general: {
        appearance: '',
        consciousness: 'Alert',
        pallor: false,
        icterus: false,
        cyanosis: false,
        clubbing: false,
        lymphadenopathy: false,
        edema: false,
      },
      systemic: {
        cardiovascular: '',
        respiratory: '',
        abdominal: '',
        neurological: '',
        musculoskeletal: '',
      },
    },
    assessment: consultation.assessment || {
      provisionalDiagnosis: [],
      differentialDiagnosis: [],
      problemList: [],
    },
    plan: consultation.plan || {
      investigations: {
        labTests: [],
        radiology: [],
        procedures: [],
      },
      treatment: {
        medications: [],
        procedures: [],
        referrals: [],
        followUp: {
          instructions: '',
        },
      },
    },
    soapNotes: consultation.soapNotes || {
      subjective: '',
      objective: '',
      assessment: '',
      plan: '',
    },
    createdAt: new Date(),
    updatedAt: new Date(),
  }
}

export function useConsultation(patientId?: string) {
  const user = useAuthStore((state) => state.user)
  const queryClient = useQueryClient()
  const { logEvent } = useAuditLog()
  const [soapNotes, setSoapNotes] = useState<SOAPNotes>({
    subjective: '',
    objective: '',
    assessment: '',
    plan: '',
  })
  const [prescriptionItems, setPrescriptionItems] = useState<PrescriptionItem[]>([])
  const [labOrders, setLabOrders] = useState<LabTestOrder[]>([])

  // Auto-save every 30 seconds
  useEffect(() => {
    if (!patientId || !user) return

    const interval = setInterval(() => {
      if (soapNotes.subjective || soapNotes.objective || soapNotes.assessment || soapNotes.plan) {
        handleAutoSave()
      }
    }, 30000) // 30 seconds

    return () => clearInterval(interval)
  }, [soapNotes, patientId, user])

  const handleAutoSave = async () => {
    if (!patientId || !user) return

    try {
      await saveConsultation({
        patientId,
        doctorId: user.id,
        soapNotes,
        plan: {
          investigations: {
            labTests: labOrders,
            radiology: [],
            procedures: [],
          },
          treatment: {
            medications: prescriptionItems,
            procedures: [],
            referrals: [],
            followUp: {
              instructions: '',
            },
          },
        },
      })
      console.log('Auto-saved consultation')
    } catch (error) {
      console.error('Auto-save failed:', error)
    }
  }

  const saveConsultationMutation = useMutation({
    mutationFn: saveConsultation,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['consultations', patientId] })
      logEvent('CREATE', 'EMR', data.id, 'Consultation saved', undefined, undefined, patientId)
      toast.success('Consultation saved successfully')
    },
    onError: (error) => {
      toast.error('Failed to save consultation')
      console.error(error)
    },
  })

  const handleSave = () => {
    if (!patientId || !user) {
      toast.error('Patient or user not available')
      return
    }

    saveConsultationMutation.mutate({
      patientId,
      doctorId: user.id,
      soapNotes,
      plan: {
        investigations: {
          labTests: labOrders,
          radiology: [],
          procedures: [],
        },
        treatment: {
          medications: prescriptionItems,
          procedures: [],
          referrals: [],
          followUp: {
            instructions: '',
          },
        },
      },
    })
  }

  return {
    soapNotes,
    setSoapNotes,
    prescriptionItems,
    setPrescriptionItems,
    labOrders,
    setLabOrders,
    handleSave,
    isSaving: saveConsultationMutation.isPending,
  }
}

