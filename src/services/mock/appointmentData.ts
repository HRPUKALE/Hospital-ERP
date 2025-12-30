import { faker } from '@faker-js/faker'
import { Appointment } from '@/types/appointment'

// Cache for appointments
let cachedAppointments: Appointment[] | null = null

export function generateMockAppointments(count: number = 200): Appointment[] {
  if (cachedAppointments) {
    return cachedAppointments
  }

  const appointments: Appointment[] = []
  const statuses: Appointment['status'][] = ['Scheduled', 'Confirmed', 'In Progress', 'Completed', 'Cancelled', 'No Show']
  const types: Appointment['type'][] = ['New', 'Follow-up', 'Review']
  const departments = ['Cardiology', 'Orthopedics', 'Pediatrics', 'General Medicine', 'Surgery', 'Neurology', 'Dermatology', 'Oncology']
  const doctors = [
    'Dr. James Wilson', 'Dr. Maria Garcia', 'Dr. William Brown', 'Dr. Jennifer Lee', 'Dr. Christopher Davis',
    'Dr. Amanda Martinez', 'Dr. Matthew Thompson', 'Dr. Jessica White', 'Dr. Daniel Harris', 'Dr. Ashley Clark'
  ]

  for (let i = 0; i < count; i++) {
    // Generate dates around today - some past, some today, some future
    const daysOffset = faker.number.int({ min: -30, max: 30 })
    const appointmentDate = new Date()
    appointmentDate.setDate(appointmentDate.getDate() + daysOffset)
    appointmentDate.setHours(0, 0, 0, 0)

    const appointmentTime = faker.date.recent({ days: 30 })

    appointments.push({
      id: `appt-${i + 1}`,
      patientId: `patient-${faker.number.int({ min: 1, max: 100 })}`,
      patientName: faker.person.fullName(),
      uhd: `HOSP-${faker.date.recent().toISOString().slice(0, 10).replace(/-/g, '')}-${String(i + 1).padStart(4, '0')}`,
      doctorId: `doctor-${faker.number.int({ min: 1, max: 20 })}`,
      doctorName: faker.helpers.arrayElement(doctors),
      department: faker.helpers.arrayElement(departments),
      appointmentDate,
      appointmentTime: appointmentTime.toTimeString().slice(0, 5),
      duration: faker.helpers.arrayElement([15, 30, 45, 60]),
      type: faker.helpers.arrayElement(types),
      status: faker.helpers.arrayElement(statuses),
      reason: faker.helpers.arrayElement([
        'Routine checkup',
        'Follow-up for diabetes',
        'Chest pain evaluation',
        'Fever and cough',
        'Hypertension follow-up',
        'Annual physical examination',
        'Post-surgery follow-up',
        'Medication review',
        'Lab results discussion',
        'Emergency consultation'
      ]),
      priority: faker.helpers.arrayElement(['Normal', 'Urgent', 'Emergency']),
      createdAt: faker.date.past({ years: 1 }),
      updatedAt: faker.date.recent({ days: 30 }),
      createdBy: `receptionist-${faker.number.int({ min: 1, max: 10 })}`,
      hospitalId: faker.helpers.arrayElement(['hosp-1', 'hosp-2', 'hosp-3', 'hosp-4', 'hosp-5']),
    })
  }

  cachedAppointments = appointments
  return appointments
}

export function getMockAppointments(): Appointment[] {
  if (!cachedAppointments) {
    cachedAppointments = generateMockAppointments()
  }
  return cachedAppointments || []
}

export function getAppointmentsByDate(date: Date): Appointment[] {
  const appointments = getMockAppointments()
  const dateStr = date.toISOString().split('T')[0]
  return appointments.filter(apt => {
    const aptDate = new Date(apt.appointmentDate).toISOString().split('T')[0]
    return aptDate === dateStr
  })
}

export function getAppointmentsByDoctor(doctorId: string): Appointment[] {
  return getMockAppointments().filter(apt => apt.doctorId === doctorId)
}

export function getAppointmentsByPatient(patientId: string): Appointment[] {
  return getMockAppointments().filter(apt => apt.patientId === patientId)
}

export function clearAppointmentsCache(): void {
  cachedAppointments = null
}
