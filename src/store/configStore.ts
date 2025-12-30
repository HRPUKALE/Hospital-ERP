import { create } from 'zustand'

interface HospitalConfig {
  id: string
  name: string
  address: string
  contactNumber: string
  email: string
}

interface ConfigState {
  currentHospital: HospitalConfig | null
  setCurrentHospital: (hospital: HospitalConfig) => void
}

export const useConfigStore = create<ConfigState>((set) => ({
  currentHospital: null,
  setCurrentHospital: (hospital) => set({ currentHospital: hospital }),
}))

