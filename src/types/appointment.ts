export interface Appointment {
  id: string
  patientId: string
  patientName: string
  uhd: string
  doctorId: string
  doctorName: string
  department: string
  appointmentDate: Date
  appointmentTime: string
  duration: number // minutes
  type: 'New' | 'Follow-up' | 'Review'
  status: 'Scheduled' | 'Confirmed' | 'In Progress' | 'Completed' | 'Cancelled' | 'No Show'
  reason: string
  priority: 'Normal' | 'Urgent' | 'Emergency'
  tokenNumber?: number
  consultationId?: string
  createdAt: Date
  updatedAt: Date
  createdBy: string
  hospitalId: string
}

export interface DoctorSchedule {
  doctorId: string
  doctorName: string
  department: string
  days: ('Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday')[]
  slots: {
    startTime: string
    endTime: string
    duration: number
    maxPatients: number
  }[]
  isAvailable: boolean
}

export interface AppointmentSlot {
  date: Date
  time: string
  available: boolean
  bookedCount: number
  maxSlots: number
}

