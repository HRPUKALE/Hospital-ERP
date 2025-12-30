export type UserRole =
  | 'super-admin'
  | 'hospital-admin'
  | 'doctor'
  | 'nurse'
  | 'charge-nurse'
  | 'receptionist'
  | 'pharmacist'
  | 'lab-technician'
  | 'patient'

export type Permission =
  | 'view:patient:full'
  | 'view:patient:limited'
  | 'view:patient:demographics'
  | 'view:patient:assigned'
  | 'view:patient:department'
  | 'view:patient:limited:emr'
  | 'view:own:medical:records'
  | 'view:own:prescriptions'
  | 'view:own:lab:results'
  | 'view:prescriptions:dispense'
  | 'view:patient:allergies'
  | 'view:test:orders'
  | 'view:patient:identification'
  | 'write:prescription'
  | 'order:lab'
  | 'order:radiology'
  | 'administer:medication'
  | 'update:vitals'
  | 'manage:appointments'
  | 'book:own:appointments'
  | 'process:billing'
  | 'pay:own:bills'
  | 'manage:inventory'
  | 'view:reports'
  | 'view:financial:reports'
  | 'manage:staff'
  | 'configure:system'
  | 'configure:hospital:settings'
  | 'configure:platform:settings'
  | 'emergency:override'
  | 'view:audit:logs'
  | 'manage:hospitals'
  | 'view:all:hospitals'
  | 'document:consultation'
  | 'document:basic:care'
  | 'update:own:contact:info'
  | 'register:patient'
  | 'schedule:appointment'
  | 'update:contact:info'
  | 'generate:bills'
  | 'dispense:medication'
  | 'check:drug:interactions'
  | 'enter:test:results'
  | 'flag:critical:values'
  | 'manage:lab:equipment'
  | 'update:patient:status'
  | 'request:consultation'
  | 'approve:admission:discharge'
  | 'manage:departments'
  | 'manage:subscriptions'
  | 'view:system:health'
  | 'manage:users'
  | 'message:own:doctors'
  | 'override:allergy:warning'
  | 'override:drug:interaction'
  | 'calculate:dose'
  | 'reconcile:medications'
  | 'generate:referral:letter'
  | 'generate:discharge:summary'
  | 'manage:problem:list'
  | 'order:blood:products'
  | 'approve:transfer'
  | 'document:medication:administration'
  | 'manage:iv:therapy'
  | 'document:wound:care'
  | 'assess:fall:risk'
  | 'assess:pressure:ulcer:risk'
  | 'execute:care:plan'
  | 'generate:handover:report'
  | 'document:code:blue'
  | 'collect:specimen'
  | 'verify:insurance:preauth'
  | 'verify:government:card'
  | 'process:corporate:billing'
  | 'manage:visitors'
  | 'book:ambulance'
  | 'manage:mortuary'
  | 'manage:medical:records'
  | 'manage:controlled:substances'
  | 'document:compounding'
  | 'monitor:therapeutic:drugs'
  | 'review:drug:utilization'
  | 'document:patient:counseling'
  | 'report:adverse:drug:reaction'
  | 'manage:drug:recalls'
  | 'monitor:cold:chain'
  | 'track:sample:collection'
  | 'alert:critical:values'
  | 'document:quality:control'
  | 'maintain:equipment:logs'
  | 'manage:proficiency:testing'
  | 'monitor:turnaround:time'
  | 'manage:sample:rejection'
  | 'manage:point:of:care:testing'
  | 'access:telemedicine'
  | 'view:complete:health:record'
  | 'set:medication:reminders'
  | 'track:health:goals'
  | 'integrate:wearable:devices'
  | 'manage:family:records'
  | 'track:insurance:claims'
  | 'request:second:opinion'
  | 'approve:admission'
  | 'approve:discharge'
  | 'manage:insurance:providers'
  | 'verify:government:schemes'
  | 'manage:corporate:tieups'
  | 'manage:ambulance:services'
  | 'manage:accreditation'
  | 'manage:waste:disposal'
  | 'create:hospital'
  | 'suspend:hospital'
  | 'migrate:data'
  | 'view:cross:hospital:patients'
  | 'manage:api:keys'
  | 'emergency:platform:shutdown'

export interface User {
  id: string
  email: string
  mobile?: string
  name: string
  role: UserRole
  hospitalId?: string
  departmentId?: string
  department?: string | string[] // Support both single and multiple departments
  departments?: string[] // Array of departments (preferred)
  permissions: Permission[]
  lastLogin?: Date
  mfaEnabled: boolean
  avatar?: string
  employeeId?: string
  specialization?: string | string[] // Support both single and multiple specializations
  specializations?: string[] // Array of specializations (preferred)
  designation?: string

  // Indian Staff Requirements (NABH/Compliance)
  registrationNumber?: string // MCI / Nursing Council ID
  qualification?: string // Degrees
  panCard?: string // For TDS
  bankDetails?: {
    accountNumber: string
    ifscCode: string
    bankName: string
  }

  // Shift Details
  shift?: 'Day' | 'Night' | 'Rotating'
  shiftTiming?: {
    start: string
    end: string
  }
}

export interface LoginCredentials {
  emailOrMobile: string
  password: string
  rememberMe?: boolean
  otp?: string
}

export interface AuthResponse {
  user: User
  token: string
  refreshToken?: string
  expiresIn: number
}

