import type { AcuityLevel, IsolationType, CodeStatus } from './nursing'

// Nurse Shift Information
export interface NurseShiftInfo {
    shiftType: 'day' | 'evening' | 'night'
    shiftStart: string // "07:00"
    shiftEnd: string // "15:00"
    hoursWorked: number
    totalShiftHours: number
    breakSchedule?: {
        breakStart: string
        breakEnd: string
        breakType: 'meal' | 'rest'
    }[]
}

// Nurse Workload Details
export interface NurseWorkloadDetails {
    currentPatientCount: number
    maxPatientCapacity: number
    totalAcuityScore: number
    maxAcuityCapacity: number
    workloadPercentage: number
    canTakeMore: boolean
    isOverloaded: boolean
    availableCapacity: number
}

// Nurse Skills and Certifications
export interface NurseCompetencies {
    experienceLevel: 'novice' | 'advanced-beginner' | 'competent' | 'proficient' | 'expert'
    yearsOfExperience: number
    certifications: string[] // 'ACLS', 'PALS', 'BLS', 'CCRN', 'ICU'
    specializations: string[] // 'ICU', 'Pediatrics', 'Oncology'
    languages: string[]
    specialSkills: {
        ventilatorManagement?: boolean
        ivTherapy?: boolean
        woundCare?: boolean
        criticalCare?: boolean
    }
}

// Nurse Current Status
export interface NurseCurrentStatus {
    isOnDuty: boolean
    isOnBreak: boolean
    isAvailable: boolean
    currentLocation?: string
    lastSeen?: Date
}

// Complete Nurse Profile for Assignment
export interface NurseAssignmentProfile {
    id: string
    name: string
    employeeId: string
    email: string

    // Shift Information
    shift: NurseShiftInfo

    // Workload
    workload: NurseWorkloadDetails

    // Skills
    competencies: NurseCompetencies

    // Status
    status: NurseCurrentStatus

    // Current Assignments
    currentAssignments: {
        patientId: string
        patientName: string
        bedNumber: string
        acuityLevel: AcuityLevel
        assignedAt: Date
    }[]

    // Assignment History (for continuity)
    hasCaredForPatient?: boolean
    lastCaredForPatient?: Date
}

// Patient Assignment Requirements
export interface PatientAssignmentRequirements {
    patientId: string
    patientName: string
    bedNumber: string
    acuityLevel: AcuityLevel
    diagnosis: string
    isolationPrecautions: IsolationType
    codeStatus: CodeStatus

    // Care Requirements
    requiresICUCert?: boolean
    requiresVentilator?: boolean
    requiresCriticalCare?: boolean
    estimatedNursingTime?: number // minutes per shift

    // Preferences
    preferredNurseId?: string
    previousNurseId?: string
    preferredLanguage?: string
}

// Assignment Score and Recommendation
export interface AssignmentRecommendation {
    nurseId: string
    nurseName: string

    // Individual Scores (0-100)
    workloadScore: number
    skillMatchScore: number
    continuityScore: number
    proximityScore: number
    preferenceScore: number

    // Total Score
    totalScore: number

    // Recommendation Level
    recommendationLevel: 'excellent' | 'good' | 'acceptable' | 'poor' | 'not-recommended'

    // Reasons
    positiveReasons: string[]
    warnings: string[]
    criticalIssues: string[]

    // Can Assign?
    canAssign: boolean
    requiresOverride: boolean
}

// Assignment Action
export interface PatientAssignmentAction {
    patientId: string
    nurseId: string
    assignedBy: string // Charge nurse ID
    assignedAt: Date

    // AI Recommendation
    wasAIRecommended: boolean
    aiRecommendationRank?: number // 1, 2, 3, etc.
    aiScore?: number

    // Override Information
    isOverride: boolean
    overrideReason?: string

    // Assignment Type
    assignmentType: 'new' | 'reassignment' | 'emergency'
}
