import { Consultation, Prescription } from '@/types/medical'
import { delay } from './patientService'

const consultations: Consultation[] = []
const prescriptions: Prescription[] = []

export const consultationService = {
  async create(consultationData: Partial<Consultation>): Promise<Consultation> {
    await delay(500)

    const consultation: Consultation = {
      id: `consult-${Date.now()}`,
      patientId: consultationData.patientId!,
      doctorId: consultationData.doctorId!,
      doctorName: consultationData.doctorName || 'Dr. Unknown',
      hpi: consultationData.hpi || {
        onset: 'Gradual',
        duration: '',
        course: 'Progressive',
        severity: '',
        aggravatingFactors: [],
        relievingFactors: [],
        associatedSymptoms: [],
      },
      physicalExam: consultationData.physicalExam || {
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
      assessment: consultationData.assessment || {
        provisionalDiagnosis: [],
        differentialDiagnosis: [],
        problemList: [],
      },
      plan: consultationData.plan || {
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
      soapNotes: consultationData.soapNotes || {
        subjective: '',
        objective: '',
        assessment: '',
        plan: '',
      },
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    consultations.push(consultation)
    return consultation
  },

  async getByPatientId(patientId: string): Promise<Consultation[]> {
    await delay(300)
    return consultations.filter(c => c.patientId === patientId)
  },

  async update(id: string, updates: Partial<Consultation>): Promise<Consultation> {
    await delay(400)
    const consultation = consultations.find(c => c.id === id)
    if (!consultation) throw new Error('Consultation not found')
    return { ...consultation, ...updates, updatedAt: new Date() }
  },
}

export const prescriptionService = {
  async create(prescriptionData: Partial<Prescription>): Promise<Prescription> {
    await delay(400)

    const prescription: Prescription = {
      id: `pres-${Date.now()}`,
      patientId: prescriptionData.patientId!,
      doctorId: prescriptionData.doctorId!,
      doctorName: prescriptionData.doctorName || 'Dr. Unknown',
      items: prescriptionData.items || [],
      diagnosis: prescriptionData.diagnosis || [],
      notes: prescriptionData.notes,
      createdAt: new Date(),
      status: 'Pending',
    }

    prescriptions.push(prescription)
    return prescription
  },

  async getByPatientId(patientId: string): Promise<Prescription[]> {
    await delay(300)
    return prescriptions.filter(p => p.patientId === patientId)
  },
}

