import { faker } from '@faker-js/faker'
import { Prescription } from '@/types/medical'

// Cache for prescriptions
let cachedPrescriptions: Prescription[] | null = null

export function generateMockPrescriptions(count: number = 300): Prescription[] {
  if (cachedPrescriptions) {
    return cachedPrescriptions
  }

  const prescriptions: Prescription[] = []
  const statuses: Prescription['status'][] = ['Pending', 'Dispensed', 'Partially Dispensed', 'Cancelled']
  const medications = [
    'Paracetamol 500mg', 'Amoxicillin 250mg', 'Metformin 500mg', 'Amlodipine 5mg',
    'Atorvastatin 20mg', 'Omeprazole 20mg', 'Azithromycin 500mg', 'Ciprofloxacin 500mg',
    'Doxycycline 100mg', 'Ibuprofen 400mg', 'Cetirizine 10mg', 'Montelukast 10mg'
  ]

  for (let i = 0; i < count; i++) {
    const prescriptionDate = faker.date.recent({ days: 30 })
    const status = faker.helpers.arrayElement(statuses)

    prescriptions.push({
      id: `PRES-${String(i + 1).padStart(6, '0')}`,
      patientId: `patient-${faker.number.int({ min: 1, max: 100 })}`,
      doctorId: `doctor-${faker.number.int({ min: 1, max: 20 })}`,
      doctorName: `Dr. ${faker.person.fullName()}`,
      items: Array.from({ length: faker.number.int({ min: 1, max: 4 }) }, () => ({
        medicationId: faker.string.uuid(),
        medicationName: faker.helpers.arrayElement(medications),
        dosage: faker.helpers.arrayElement(['500mg', '250mg', '10mg', '20mg', '5mg']),
        frequency: faker.helpers.arrayElement(['Once daily', 'Twice daily', 'Three times daily', 'As needed']),
        duration: faker.helpers.arrayElement(['5 days', '7 days', '10 days', '14 days', '30 days']),
        route: faker.helpers.arrayElement(['Oral', 'IV', 'IM', 'Topical']),
        instructions: faker.helpers.maybe(() => faker.lorem.sentence(), { probability: 0.7 }),
        quantity: faker.number.int({ min: 10, max: 100 }),
        dispensedQuantity: status === 'Dispensed' ? faker.number.int({ min: 10, max: 100 }) : 0,
      })),
      status,
      prescriptionDate,
      validUntil: new Date(prescriptionDate.getTime() + 30 * 24 * 60 * 60 * 1000),
      createdAt: prescriptionDate,
      updatedAt: faker.date.recent({ days: 10 }),
      createdBy: `doctor-${faker.number.int({ min: 1, max: 20 })}`,
      notes: faker.helpers.maybe(() => faker.lorem.sentence(), { probability: 0.4 }),
      diagnosis: faker.helpers.arrayElements(['Hypertension', 'Type 2 Diabetes', 'Acute Bronchitis', 'Migraine', 'GERD', 'Asthma'], { min: 1, max: 3 }),
    })
  }

  cachedPrescriptions = prescriptions
  return prescriptions
}

export function getMockPrescriptions(): Prescription[] {
  if (!cachedPrescriptions) {
    cachedPrescriptions = generateMockPrescriptions()
  }
  return cachedPrescriptions || []
}

export function getPendingPrescriptions(): Prescription[] {
  return getMockPrescriptions().filter(p => p.status === 'Pending')
}

export function getPrescriptionsByPatient(patientId: string): Prescription[] {
  return getMockPrescriptions().filter(p => p.patientId === patientId)
}

export function clearPrescriptionsCache(): void {
  cachedPrescriptions = null
}

export function dispensePrescription(id: string): Prescription | null {
  if (!cachedPrescriptions) {
    cachedPrescriptions = generateMockPrescriptions()
  }

  const prescription = cachedPrescriptions.find(p => p.id === id)

  if (!prescription) return null

  prescription.status = 'Dispensed'
  prescription.updatedAt = new Date()

  // Mark all items as fully dispensed for this mock
  prescription.items.forEach(item => {
    item.dispensedQuantity = item.quantity
  })

  return prescription
}
