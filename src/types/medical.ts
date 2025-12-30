export interface SOAPNotes {
  subjective: string
  objective: string
  assessment: string
  plan: string
}

export interface Diagnosis {
  icd10Code: string
  description: string
  certainty: 'Confirmed' | 'Probable' | 'Suspected'
}

export interface PrescriptionItem {
  medicationId: string
  medicationName: string
  dosage: string
  frequency: string
  duration: string
  route: 'Oral' | 'IV' | 'IM' | 'Topical' | 'Inhalation' | 'Other'
  instructions?: string
  quantity?: number
  dispensedQuantity?: number
  genericSubstitutionAllowed?: boolean
  // Substitution tracking
  substituted?: boolean
  substitutedWith?: string
  substitutionReason?: string
  substitutedBy?: string
  substitutedAt?: Date
}

export interface DispensingRecord {
  id: string
  prescriptionId: string
  patientId: string
  patientName: string
  medications: {
    original: string
    dispensed: string
    quantity: number
    substituted: boolean
    reason?: string
  }[]
  counselingNotes?: string
  dispensedBy: string
  dispensedAt: Date
  labelPrinted: boolean
}

export interface Prescription {
  id: string
  patientId: string
  doctorId: string
  doctorName: string
  items: PrescriptionItem[]
  diagnosis: string[]
  notes?: string
  createdAt: Date
  status: 'Pending' | 'Dispensed' | 'Partially Dispensed' | 'Cancelled'
}

export interface LabTestOrder {
  id: string
  patientId: string
  patientName: string
  testId: string // The specific test code e.g. "CBC"
  testName: string
  category: string
  specimen: string
  priority: 'Routine' | 'Urgent' | 'Stat'
  instructions?: string
  orderedBy: string
  orderedAt: Date
  status: 'Ordered' | 'Collected' | 'Processing' | 'Completed' | 'Cancelled'
}

export interface LabResult {
  id: string
  orderId: string
  testId: string
  testName: string
  parameters: {
    name: string
    value: string | number
    unit: string
    normalRange: string
    status: 'Normal' | 'High' | 'Low' | 'Critical'
  }[]
  result: string
  status: 'Normal' | 'Abnormal' | 'Critical'
  reportedBy: string
  reportedAt: Date
  verifiedBy?: string
  verifiedAt?: Date
  attachmentUrl?: string
}

export interface RadiologyOrder {
  id: string
  studyType: string
  bodyPart: string
  priority: 'Routine' | 'Urgent' | 'Stat'
  clinicalIndication: string
  orderedBy: string
  orderedAt: Date
  status: 'Ordered' | 'Scheduled' | 'In Progress' | 'Completed' | 'Cancelled'
  report?: string
  images?: string[]
}

export interface Consultation {
  id: string
  patientId: string
  doctorId: string
  doctorName: string
  appointmentId?: string
  hpi: {
    onset: 'Sudden' | 'Gradual'
    duration: string
    course: 'Progressive' | 'Static' | 'Improving'
    severity: string
    aggravatingFactors: string[]
    relievingFactors: string[]
    associatedSymptoms: string[]
  }
  physicalExam: {
    general: {
      appearance: string
      consciousness: 'Alert' | 'Drowsy' | 'Unconscious'
      pallor: boolean
      icterus: boolean
      cyanosis: boolean
      clubbing: boolean
      lymphadenopathy: boolean
      edema: boolean
    }
    systemic: {
      cardiovascular: string
      respiratory: string
      abdominal: string
      neurological: string
      musculoskeletal: string
    }
  }
  assessment: {
    provisionalDiagnosis: Diagnosis[]
    differentialDiagnosis: string[]
    problemList: string[]
  }
  plan: {
    investigations: {
      labTests: LabTestOrder[]
      radiology: RadiologyOrder[]
      procedures: string[]
    }
    treatment: {
      medications: PrescriptionItem[]
      procedures: string[]
      referrals: string[]
      followUp: {
        date?: Date
        instructions: string
      }
    }
  }
  soapNotes: SOAPNotes
  createdAt: Date
  updatedAt: Date
}

export interface EMRTimelineItem {
  id: string
  type: 'consultation' | 'lab' | 'radiology' | 'prescription' | 'vital' | 'admission' | 'discharge'
  title: string
  description: string
  date: Date
  provider?: string
  data?: any
}

