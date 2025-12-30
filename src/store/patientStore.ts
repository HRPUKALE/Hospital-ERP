import { create } from 'zustand'
import { Patient } from '@/types/patient'

interface PatientState {
  currentPatient: Patient | null
  patientQueue: Patient[]
  recentPatients: Patient[]
  setCurrentPatient: (patient: Patient | null) => void
  addToQueue: (patient: Patient) => void
  removeFromQueue: (patientId: string) => void
  addToRecent: (patient: Patient) => void
  clearQueue: () => void
}

export const usePatientStore = create<PatientState>((set) => ({
  currentPatient: null,
  patientQueue: [],
  recentPatients: [],

  setCurrentPatient: (patient) => set({ currentPatient: patient }),

  addToQueue: (patient) =>
    set((state) => {
      if (state.patientQueue.find((p) => p.id === patient.id)) {
        return state
      }
      return {
        patientQueue: [...state.patientQueue, patient],
      }
    }),

  removeFromQueue: (patientId) =>
    set((state) => ({
      patientQueue: state.patientQueue.filter((p) => p.id !== patientId),
    })),

  addToRecent: (patient) =>
    set((state) => {
      const filtered = state.recentPatients.filter((p) => p.id !== patient.id)
      return {
        recentPatients: [patient, ...filtered].slice(0, 10), // Keep last 10
      }
    }),

  clearQueue: () => set({ patientQueue: [] }),
}))

