export interface Address {
  line1: string
  line2?: string
  city: string
  state: string
  pincode: string
  country?: string
}

export interface EmergencyContact {
  name: string
  relationship: 'Spouse' | 'Parent' | 'Child' | 'Sibling' | 'Friend' | 'Other'
  mobile: string
  email?: string
  address?: string
  canMakeMedicalDecisions?: boolean
}

export interface Allergy {
  type: 'drug' | 'food' | 'environmental' | 'other'
  name: string
  severity: 'Mild' | 'Moderate' | 'Severe' | 'Anaphylactic'
  reaction?: string
}

export interface CurrentMedication {
  name: string
  dosage: string
  frequency: string
  startDate: Date
  prescribedBy?: string
}

export interface PastSurgery {
  procedure: string
  date: Date
  hospital: string
  surgeon?: string
}

export interface FamilyHistory {
  condition: string
  relation: 'Parent' | 'Sibling' | 'Grandparent' | 'Other'
  ageAtDiagnosis?: number
}

export interface InsuranceDetails {
  provider: string
  policyNumber: string
  policyHolder: string
  relationship: 'Self' | 'Spouse' | 'Parent' | 'Employer'
  coverageType: 'Cashless' | 'Reimbursement'
  sumInsured: number
  validity: {
    from: Date
    to: Date
  }
  tpa?: string
  cardPhoto?: string
}

export interface DigitalSignature {
  signed: boolean
  signature?: string
  witness?: string
  date: Date
}

export interface Patient {
  id: string
  uhd: string
  personalDetails: {
    fullName: string
    dateOfBirth: Date
    age: number
    gender: 'Male' | 'Female' | 'Other' | 'Unknown'
    maritalStatus?: 'Single' | 'Married' | 'Divorced' | 'Widowed'
    bloodGroup?: 'A+' | 'A-' | 'B+' | 'B-' | 'O+' | 'O-' | 'AB+' | 'AB-' | 'Unknown'
    nationality: string
    religion?: string
    languages: string[]
  }
  identification: {
    type: 'Aadhar' | 'PAN' | 'Passport' | 'Driving License' | 'Voter ID'
    number: string
    photo?: string
    expiryDate?: Date
  }
  contact: {
    mobile: string
    alternateMobile?: string
    email?: string
    address: {
      current: Address
      permanent?: Address
    }
    emergencyContacts: EmergencyContact[]
  }
  medical: {
    knownAllergies: Allergy[]
    currentMedications: CurrentMedication[]
    chronicConditions: string[]
    pastSurgeries: PastSurgery[]
    familyHistory: FamilyHistory[]
  }
  lifestyle: {
    smoking: {
      status: 'Never' | 'Former' | 'Current'
      years?: number
      cigarettesPerDay?: number
      quitDate?: Date
    }
    alcohol: {
      status: 'Never' | 'Occasional' | 'Regular'
      unitsPerWeek?: number
      type?: string
    }
    diet: 'Vegetarian' | 'Non-Vegetarian' | 'Vegan' | 'Other'
    physicalActivity: 'Sedentary' | 'Light' | 'Moderate' | 'Heavy'
    occupation?: string
  }
  insurance?: {
    primaryInsurance: InsuranceDetails
    secondaryInsurance?: InsuranceDetails
    governmentScheme?: {
      schemeName: 'Ayushman Bharat' | 'ESIC' | 'CGHS' | 'ECHS'
      beneficiaryId: string
      verificationStatus: 'Pending' | 'Verified' | 'Rejected'
    }
  }
  consents: {
    generalConsent: DigitalSignature
    privacyConsent: DigitalSignature
    financialConsent: DigitalSignature
    photoConsent?: DigitalSignature
  }
  createdAt: Date
  updatedAt: Date
  createdBy?: string
  hospitalId?: string

  // Indian Market Specific Fields
  abhaNumber?: string // 14-digit ABHA number
  abhaAddress?: string // e.g., name@abdm
  isMLC?: boolean // Medico-Legal Case
  mlcNumber?: string
  caste?: 'SC' | 'ST' | 'OBC' | 'General' | 'Other'
  economicStatus?: 'APL' | 'BPL' // Above/Below Poverty Line
  rationCardNumber?: string
  guardianName?: string
  guardianRelationship?: 'Father' | 'Mother' | 'Spouse' | 'Son' | 'Daughter' | 'Other'
}

export interface TriageData {
  vitals: {
    temperature: number
    bloodPressure: {
      systolic: number
      diastolic: number
      position: 'Sitting' | 'Standing' | 'Lying'
    }
    pulse: {
      rate: number
      rhythm: 'Regular' | 'Irregular'
      volume: 'Normal' | 'Weak' | 'Bounding'
    }
    respiratoryRate: number
    spO2: number
    painScore: number
    bloodGlucose?: number
    weight: number
    height: number
    bmi: number
  }
  triage: {
    chiefComplaint: string
    duration: string
    severity: 'Mild' | 'Moderate' | 'Severe'
    triageCategory: 'Red' | 'Orange' | 'Yellow' | 'Green' | 'Blue'
    assignedPriority: number
    initialAssessment: string
    nurseNotes: string
    covidScreening?: {
      fever: boolean
      cough: boolean
      breathlessness: boolean
      travelHistory: boolean
      contactHistory: boolean
    }
  }
  recordedBy: string
  recordedAt: Date
}

