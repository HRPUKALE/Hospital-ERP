// Nursing-specific type definitions

export type AcuityLevel = 1 | 2 | 3 | 4 | 5

export type ShiftType = 'day' | 'night' | 'evening'

export type CodeStatus = 'Full Code' | 'DNR' | 'DNI' | 'AND' | 'Comfort Care'

export type IsolationType = 'None' | 'Contact' | 'Droplet' | 'Airborne' | 'Protective'

export type ConsciousnessLevel = 'Alert' | 'Voice' | 'Pain' | 'Unresponsive'

// Patient Assignment
export interface NurseAssignment {
    id: string
    nurseId: string
    nurseName: string
    patientId: string
    patientName: string
    bedNumber: string
    wardId: string
    wardName: string
    shiftDate: Date
    shiftType: ShiftType
    acuityLevel: AcuityLevel
    codeStatus: CodeStatus
    isolationPrecautions: IsolationType
    assignedBy: string
    assignedAt: Date
    notes?: string
}

// Shift Handover (SBAR Format)
export interface ShiftHandover {
    id: string
    patientId: string
    patientName: string
    bedNumber: string
    fromNurseId: string
    fromNurseName: string
    toNurseId: string
    toNurseName: string
    handoverDate: Date
    shiftType: ShiftType

    // SBAR Components
    situation: string // Current patient status
    background: string // Relevant medical history, diagnosis
    assessment: string // Current assessment, vital signs trends
    recommendation: string // What needs to be done

    // Additional Information
    criticalInfo: string[] // Allergies, code status, isolation
    pendingTasks: string[] // Unfinished tasks
    pendingOrders: string[] // New orders not yet executed
    familyUpdates: string // Family communication notes

    // Handover Completion
    receivedAt?: Date
    acknowledgedBy?: string
    questions?: string

    createdAt: Date
}

// Nursing Notes (SOAP Format)
export interface NursingNote {
    id: string
    patientId: string
    patientName: string
    nurseId: string
    nurseName: string
    noteType: 'progress' | 'admission' | 'discharge' | 'incident' | 'shift-summary'

    // SOAP Components
    subjective: string // Patient's complaints, concerns
    objective: string // Vital signs, observations, measurements
    assessment: string // Nurse's clinical judgment
    plan: string // Nursing interventions planned

    createdAt: Date
    updatedAt?: Date
}

// Intake/Output Tracking
export interface IntakeOutputRecord {
    id: string
    patientId: string
    recordedBy: string
    recordedAt: Date
    shiftType: ShiftType

    type: 'intake' | 'output'
    category: 'oral' | 'IV' | 'tube-feeding' | 'blood-products' | 'urine' | 'drainage' | 'emesis' | 'stool' | 'other'
    amount: number // in mL
    description?: string

    // Calculated totals
    shiftTotal?: number
    dayTotal?: number
    balance?: number
}

// Fall Risk Assessment (Morse Fall Scale)
export interface FallRiskAssessment {
    id: string
    patientId: string
    assessedBy: string
    assessedAt: Date

    // Morse Fall Scale Components
    historyOfFalling: boolean // 25 points if yes
    secondaryDiagnosis: boolean // 15 points if yes
    ambulatoryAid: 'none' | 'bed-rest' | 'crutches-cane-walker' | 'furniture' // 0, 0, 15, 30
    ivTherapy: boolean // 20 points if yes
    gait: 'normal' | 'weak' | 'impaired' // 0, 10, 20
    mentalStatus: 'oriented' | 'forgets-limitations' // 0, 15

    // Calculated
    totalScore: number // 0-125
    riskLevel: 'low' | 'moderate' | 'high' // Low: 0-24, Moderate: 25-50, High: ≥51

    // Interventions
    interventions: string[]

    nextAssessmentDue?: Date
}

// Pressure Ulcer Risk (Braden Scale)
export interface BradenScaleAssessment {
    id: string
    patientId: string
    assessedBy: string
    assessedAt: Date

    // Braden Scale Components (each 1-4 points)
    sensoryPerception: 1 | 2 | 3 | 4 // Ability to respond to pressure-related discomfort
    moisture: 1 | 2 | 3 | 4 // Degree to which skin is exposed to moisture
    activity: 1 | 2 | 3 | 4 // Degree of physical activity
    mobility: 1 | 2 | 3 | 4 // Ability to change and control body position
    nutrition: 1 | 2 | 3 | 4 // Usual food intake pattern
    frictionShear: 1 | 2 | 3 // Friction and shear forces

    // Calculated
    totalScore: number // 6-23
    riskLevel: 'no-risk' | 'mild' | 'moderate' | 'high' | 'severe'
    // No Risk: 19-23, Mild: 15-18, Moderate: 13-14, High: 10-12, Severe: ≤9

    // Interventions
    interventions: string[]

    nextAssessmentDue?: Date
}

// Pain Assessment
export interface PainAssessment {
    id: string
    patientId: string
    assessedBy: string
    assessedAt: Date

    // Pain Characteristics
    painScore: number // 0-10 (Numeric Rating Scale)
    location: string[]
    quality: string[] // 'sharp', 'dull', 'burning', 'aching', 'stabbing', etc.
    onset: Date
    duration: string
    pattern: 'constant' | 'intermittent' | 'breakthrough'

    // Aggravating/Relieving Factors
    aggravatingFactors: string[]
    relievingFactors: string[]

    // Impact
    impactOnSleep: boolean
    impactOnActivity: boolean
    impactOnMood: boolean

    // Interventions
    interventionsGiven: string[]
    medicationGiven?: string
    nonPharmacologicalInterventions?: string[]

    // Reassessment
    reassessmentScore?: number
    reassessmentTime?: Date
}

// Early Warning Score (EWS)
export interface EarlyWarningScore {
    id: string
    patientId: string
    vitalSignsId: string
    calculatedBy: string
    calculatedAt: Date

    // Individual Component Scores
    respiratoryRateScore: number // 0-3
    spo2Score: number // 0-3
    temperatureScore: number // 0-2
    systolicBPScore: number // 0-3
    heartRateScore: number // 0-3
    consciousnessScore: number // 0-3

    // Vital Values (for reference)
    respiratoryRate: number
    spo2: number
    temperature: number
    systolicBP: number
    heartRate: number
    consciousness: ConsciousnessLevel

    // Total Score
    totalScore: number // 0-20
    alertLevel: 'green' | 'yellow' | 'orange' | 'red'
    // Green: 0-2, Yellow: 3-4, Orange: 5-6, Red: 7+

    // Actions
    actionRequired: string
    actionTaken?: string
    physicianNotified?: boolean
    physicianNotifiedAt?: Date
}

// Medication Reconciliation
export interface MedicationReconciliation {
    id: string
    patientId: string
    reconciliationType: 'admission' | 'transfer' | 'discharge'
    reconciledBy: string
    reconciledAt: Date

    // Home Medications
    homeMedications: {
        medicationName: string
        dosage: string
        frequency: string
        route: string
        prescriber?: string
        lastTaken?: Date
    }[]

    // Current Hospital Medications
    currentMedications: {
        medicationName: string
        dosage: string
        frequency: string
        route: string
        orderedBy: string
        startDate: Date
    }[]

    // Discrepancies
    discrepancies: {
        type: 'omission' | 'addition' | 'dosage-change' | 'frequency-change' | 'route-change'
        medication: string
        description: string
        resolved: boolean
        resolvedBy?: string
        resolvedAt?: Date
        resolution?: string
    }[]

    // Physician Review
    reviewedByPhysician: boolean
    reviewedBy?: string
    reviewedAt?: Date

    // Patient/Family Education
    educationProvided: boolean
    educationNotes?: string
}

// IV Therapy
export interface IVTherapy {
    id: string
    patientId: string

    // Insertion Details
    insertedBy: string
    insertedAt: Date
    site: string // 'right hand', 'left forearm', 'right AC', etc.
    catheterType: 'peripheral' | 'central' | 'PICC' | 'midline'
    catheterSize: string // '18G', '20G', '22G', etc.
    attempts: number

    // Fluid/Medication
    fluidType: string
    additives?: string[]
    infusionRate: number // mL/hr
    totalVolume?: number

    // Site Assessments
    assessments: IVSiteAssessment[]

    // Discontinuation
    discontinuedAt?: Date
    discontinuedBy?: string
    discontinuationReason?: string

    // Complications
    complications?: {
        type: 'infiltration' | 'phlebitis' | 'infection' | 'occlusion' | 'dislodgement'
        identifiedAt: Date
        severity: 'mild' | 'moderate' | 'severe'
        actionTaken: string
    }[]
}

export interface IVSiteAssessment {
    id: string
    ivTherapyId: string
    assessedBy: string
    assessedAt: Date

    // Phlebitis Scale (0-4)
    phlebitisScore: number
    // 0: No symptoms
    // 1: Erythema at access site with or without pain
    // 2: Pain at access site with erythema and/or edema
    // 3: Pain with erythema, streak formation, palpable venous cord
    // 4: Pain with erythema, streak formation, palpable venous cord >1 inch, purulent drainage

    // Assessment Findings
    patent: boolean
    redness: boolean
    swelling: boolean
    pain: boolean
    warmth: boolean
    drainage: boolean

    notes?: string
    actionTaken?: string
}

// Nursing Care Plan
export interface NursingCarePlan {
    id: string
    patientId: string

    // Nursing Diagnosis (NANDA)
    nursingDiagnosis: string
    relatedFactors: string[]
    evidencedBy: string[]

    // Goals (SMART format)
    goals: {
        id: string
        description: string
        timeframe: string
        measurable: string
        status: 'active' | 'met' | 'partially-met' | 'not-met' | 'revised'
    }[]

    // Interventions
    interventions: {
        id: string
        description: string
        frequency: string
        rationale: string
        assignedTo?: string
        status: 'active' | 'completed' | 'discontinued'
    }[]

    // Evaluations
    evaluations: {
        id: string
        evaluatedBy: string
        evaluatedAt: Date
        goalId: string
        outcome: string
        status: 'met' | 'partially-met' | 'not-met'
        revisions?: string
    }[]

    createdBy: string
    createdAt: Date
    updatedAt?: Date
    status: 'active' | 'resolved' | 'revised'
}

// Incident Report
export interface IncidentReport {
    id: string
    patientId?: string
    patientName?: string

    // Incident Details
    incidentType: 'fall' | 'medication-error' | 'pressure-ulcer' | 'patient-complaint' | 'equipment-failure' | 'staff-injury' | 'other'
    incidentDate: Date
    location: string

    // Description
    description: string
    witnessedBy?: string[]

    // Patient Impact
    patientImpact: 'none' | 'minor' | 'moderate' | 'severe' | 'death'
    injuryDescription?: string

    // Immediate Actions
    immediateAction: string
    physicianNotified: boolean
    familyNotified: boolean

    // Severity
    severity: 'minor' | 'moderate' | 'severe' | 'sentinel'

    // Investigation
    rootCause?: string
    contributingFactors?: string[]
    preventiveMeasures?: string[]

    // Reporting
    reportedBy: string
    reportedAt: Date
    reviewedBy?: string
    reviewedAt?: Date
    status: 'reported' | 'under-review' | 'resolved' | 'closed'

    // Follow-up
    followUpRequired: boolean
    followUpActions?: string[]
}

// Nursing Task
export interface NursingTask {
    id: string
    patientId: string
    patientName: string
    bedNumber: string

    // Task Details
    taskType: 'vitals' | 'medication' | 'assessment' | 'procedure' | 'documentation' | 'education' | 'other'
    title: string
    description: string

    // Scheduling
    scheduledFor: Date
    dueAt: Date

    // Priority
    priority: 'critical' | 'high' | 'normal' | 'low'

    // Assignment
    assignedTo: string
    assignedBy: string

    // Status
    status: 'pending' | 'in-progress' | 'completed' | 'overdue' | 'delegated' | 'cancelled'

    // Completion
    completedAt?: Date
    completedBy?: string
    completionNotes?: string

    // Delegation
    delegatedTo?: string
    delegatedAt?: Date
    delegationNotes?: string

    // Recurrence
    recurring: boolean
    recurrencePattern?: 'hourly' | 'q2h' | 'q4h' | 'q6h' | 'q8h' | 'daily' | 'bid' | 'tid' | 'qid'

    createdAt: Date
}

// Vital Signs with Enhanced Data
export interface VitalSigns {
    id: string
    patientId: string
    recordedBy: string
    recordedAt: Date

    // Core Vitals
    temperature: number // Celsius
    systolicBP: number
    diastolicBP: number
    pulse: number // bpm
    respiratoryRate: number // per minute
    spO2: number // percentage

    // Additional Measurements
    painScore?: number // 0-10
    weight?: number // kg
    height?: number // cm
    bmi?: number

    // Consciousness
    consciousness?: ConsciousnessLevel

    // Context
    position?: 'lying' | 'sitting' | 'standing'
    oxygenSupport?: {
        type: 'room-air' | 'nasal-cannula' | 'face-mask' | 'non-rebreather' | 'ventilator'
        flowRate?: number // L/min
        fiO2?: number // percentage
    }

    // Early Warning Score
    earlyWarningScore?: EarlyWarningScore

    // Notes
    notes?: string
}

// Ward Round Checklist
export interface WardRoundChecklist {
    id: string
    patientId: string
    nurseId: string
    roundTime: Date
    roundType: 'hourly' | 'safety' | 'comfort'

    // 4 Ps Check
    pain: {
        checked: boolean
        painScore?: number
        actionTaken?: string
    }
    potty: {
        checked: boolean
        assistanceProvided: boolean
        notes?: string
    }
    position: {
        checked: boolean
        repositioned: boolean
        notes?: string
    }
    possessions: {
        checked: boolean
        callLightInReach: boolean
        personalItemsSecure: boolean
        notes?: string
    }

    // Additional Checks
    environmentalSafety: boolean
    bedsideRailsUp: boolean
    bedInLowPosition: boolean

    notes?: string
    completedAt: Date
}

// Patient Education
export interface PatientEducation {
    id: string
    patientId: string
    educatedBy: string
    educatedAt: Date

    // Education Topic
    topic: string
    category: 'medication' | 'disease-process' | 'procedure' | 'discharge' | 'diet' | 'activity' | 'wound-care' | 'other'

    // Method
    method: 'verbal' | 'demonstration' | 'written-materials' | 'video' | 'combination'
    materialsProvided: string[]

    // Comprehension Assessment (Teach-Back)
    teachBackPerformed: boolean
    comprehensionLevel: 'full' | 'partial' | 'minimal'
    teachBackNotes?: string

    // Barriers to Learning
    barriersIdentified: string[]
    // e.g., 'language', 'hearing', 'vision', 'cognitive', 'emotional', 'literacy'

    // Family Involvement
    familyPresent: boolean
    familyMembers?: string[]

    // Follow-up
    followUpRequired: boolean
    followUpNotes?: string

    notes?: string
}
