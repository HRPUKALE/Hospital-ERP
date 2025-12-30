import { Patient } from '@/types/patient'
import { UserRole } from '@/types/user'
import { getMockPatients } from './patientData'
import { getMockAppointments } from './appointmentData'
import { generateUHD } from '@/lib/utils'

export const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export const patientService = {
  async getAll(role?: UserRole, userId?: string, _departmentId?: string): Promise<Patient[]> {
    await delay(500)
    let patients = getMockPatients()

    // Role-based filtering
    if (role === 'patient') {
      // Patients can ONLY see their own data
      if (userId) {
        patients = patients.filter(p => p.id === userId)
      } else {
        return [] // No access if no userId
      }
    } else if (role === 'doctor') {
      // Doctors see patients who have appointments with them (Past or Future)
      if (userId) {
        const allAppointments = getMockAppointments()
        const myPatientIds = new Set(
          allAppointments
            .filter(apt => apt.doctorId === userId)
            .map(apt => apt.patientId)
        )

        // Also show patients who might be specifically assigned via other means (simulated)
        // For now, strict appointment linkage
        patients = patients.filter(p => myPatientIds.has(p.id))
      }
    } else if (role === 'nurse') {
      // Nurses see only assigned patients (Simulated for Ward A)
      // For now, we'll keep showing all for nurses as they often cross-cover, 
      // but in strict mode we would filter by Ward.
      // patients = patients 
    } else if (role === 'lab-technician') {
      // Lab Technicians only see patients who have lab orders
      const { getMockLabOrders } = await import('./labService')
      const allOrders = getMockLabOrders()
      const patientIdsWithOrders = new Set(allOrders.map(o => o.patientId))
      patients = patients.filter(p => patientIdsWithOrders.has(p.id))
    }
    // Other roles (receptionist, hospital-admin, etc.) can see all patients

    return patients
  },

  async getById(id: string, role?: UserRole, userId?: string): Promise<Patient | null> {
    await delay(300)
    const patients = getMockPatients()
    const patient = patients.find(p => p.id === id)

    if (!patient) return null

    // Role-based access control
    if (role === 'patient') {
      // Patients can ONLY access their own data
      if (userId && patient.id !== userId) {
        throw new Error('Access denied: Patients can only view their own data')
      }
    }
    // Doctors/Nurses generally can "Break Glass" access any patient by ID if they have the link/search,
    // even if not in their "My Patients" list. This allows for emergency access.

    return patient
  },

  async search(query: string, role?: UserRole, userId?: string): Promise<Patient[]> {
    await delay(400)
    // Search always searches the GLOBAL directory (except for patients)
    // This allows doctors to find NEW patients not yet in their list.
    let patients = getMockPatients()

    // Apply role-based filtering first
    if (role === 'patient') {
      if (userId) {
        patients = patients.filter(p => p.id === userId)
      } else {
        return []
      }
    }

    // Then apply search filter
    const lowerQuery = query.toLowerCase()
    return patients.filter(p =>
      p.personalDetails.fullName.toLowerCase().includes(lowerQuery) ||
      p.uhd.toLowerCase().includes(lowerQuery) ||
      p.contact.mobile.includes(query)
    )
  },

  async create(patientData: Partial<Patient>): Promise<Patient> {
    await delay(800)
    const newPatient: Patient = {
      id: `patient-${Date.now()}`,
      uhd: generateUHD(),
      personalDetails: patientData.personalDetails!,
      identification: patientData.identification!,
      contact: patientData.contact!,
      medical: patientData.medical || {
        knownAllergies: [],
        currentMedications: [],
        chronicConditions: [],
        pastSurgeries: [],
        familyHistory: [],
      },
      lifestyle: patientData.lifestyle || {
        smoking: { status: 'Never' },
        alcohol: { status: 'Never' },
        diet: 'Vegetarian',
        physicalActivity: 'Light',
      },
      insurance: patientData.insurance,
      consents: patientData.consents!,
      createdAt: new Date(),
      updatedAt: new Date(),
      hospitalId: patientData.hospitalId,
    }
    return newPatient
  },

  async update(id: string, updates: Partial<Patient>): Promise<Patient> {
    await delay(500)
    const patients = getMockPatients()
    const patient = patients.find(p => p.id === id)
    if (!patient) throw new Error('Patient not found')
    return { ...patient, ...updates, updatedAt: new Date() }
  },
}
