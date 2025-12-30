import { UserRole } from '@/types/user'

export const routeConfig: Record<UserRole, string[]> = {
  'super-admin': [
    '/super-admin/dashboard',
    '/super-admin/hospitals',
    '/super-admin/subscriptions',
    '/super-admin/audit',
    '/super-admin/settings',
  ],
  'hospital-admin': [
    '/hospital-admin/dashboard',
    '/hospital-admin/staff',
    '/hospital-admin/departments',
    '/hospital-admin/billing',
    '/hospital-admin/reports',
    '/hospital-admin/settings',
  ],
  'doctor': [
    '/doctor/dashboard',
    '/doctor/consultation',
    '/doctor/patients',
    '/doctor/appointments',
    '/doctor/rounds',
    '/doctor/results',
  ],
  'nurse': [
    '/nurse/dashboard',
    '/nurse/patients',
    '/nurse/vitals',
    '/nurse/medications',
    '/nurse/tasks',
  ],
  'charge-nurse': [
    '/charge-nurse/dashboard',
    '/charge-nurse/assign-patients',
    '/charge-nurse/ward-overview',
    '/charge-nurse/handover',
  ],
  'receptionist': [
    '/receptionist/dashboard',
    '/receptionist/registration',
    '/receptionist/appointments',
    '/receptionist/queue',
    '/receptionist/billing',
  ],
  'pharmacist': [
    '/pharmacist/dashboard',
    '/pharmacist/prescriptions',
    '/pharmacist/inventory',
    '/pharmacist/dispensing',
  ],
  'lab-technician': [
    '/lab/dashboard',
    '/lab/orders',
    '/lab/results',
    '/lab/samples',
  ],
  'patient': [
    '/patient/dashboard',
    '/patient/appointments',
    '/patient/prescriptions',
    '/patient/results',
    '/patient/bills',
  ],
}

