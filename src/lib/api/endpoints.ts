export const API_ENDPOINTS = {
  // Auth
  AUTH: {
    LOGIN: '/auth/login',
    LOGOUT: '/auth/logout',
    REFRESH: '/auth/refresh',
    MFA: '/auth/mfa',
  },
  // Patients
  PATIENTS: {
    LIST: '/patients',
    CREATE: '/patients',
    GET: (id: string) => `/patients/${id}`,
    UPDATE: (id: string) => `/patients/${id}`,
    SEARCH: '/patients/search',
    REGISTER: '/patients/register',
  },
  // Appointments
  APPOINTMENTS: {
    LIST: '/appointments',
    CREATE: '/appointments',
    GET: (id: string) => `/appointments/${id}`,
    UPDATE: (id: string) => `/appointments/${id}`,
    CANCEL: (id: string) => `/appointments/${id}/cancel`,
  },
  // Consultations
  CONSULTATIONS: {
    LIST: '/consultations',
    CREATE: '/consultations',
    GET: (id: string) => `/consultations/${id}`,
    UPDATE: (id: string) => `/consultations/${id}`,
  },
  // EMR
  EMR: {
    GET: (patientId: string) => `/emr/${patientId}`,
    TIMELINE: (patientId: string) => `/emr/${patientId}/timeline`,
  },
  // Billing
  BILLING: {
    INVOICES: '/billing/invoices',
    CREATE: '/billing/invoices',
    GET: (id: string) => `/billing/invoices/${id}`,
    PAY: (id: string) => `/billing/invoices/${id}/pay`,
  },
  // Pharmacy
  PHARMACY: {
    PRESCRIPTIONS: '/pharmacy/prescriptions',
    DISPENSE: (id: string) => `/pharmacy/prescriptions/${id}/dispense`,
  },
  // Lab
  LAB: {
    ORDERS: '/lab/orders',
    RESULTS: '/lab/results',
    GET: (id: string) => `/lab/results/${id}`,
  },
  // Audit
  AUDIT: {
    LOGS: '/audit/logs',
  },
} as const

