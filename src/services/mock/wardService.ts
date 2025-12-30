import { faker } from '@faker-js/faker'

export interface Ward {
  id: string
  name: string
  type: 'General Ward' | 'ICU' | 'Emergency' | 'Pediatrics' | 'Maternity' | 'Orthopedics'
  totalBeds: number
  availableBeds: number
  occupiedBeds: number
  reservedBeds: number
  hospitalId: string
}

export interface Bed {
  id: string
  number: string
  wardId: string
  wardName: string
  status: 'available' | 'occupied' | 'cleaning' | 'reserved' | 'maintenance'
  patientId?: string
  patientName?: string
  admissionDate?: Date
  expectedDischargeDate?: Date
  bedType: 'General' | 'Private' | 'Semi-Private' | 'ICU'
  roomNumber?: string
  hospitalId: string

  // Logical Enhancements
  dailyRate?: number
  equipment?: string[]
  nurseStation?: string
}



let cachedWards: Ward[] | null = null
let cachedBeds: Bed[] | null = null

export function generateMockWards(): Ward[] {
  if (cachedWards) {
    return cachedWards
  }

  const wards: Ward[] = [
    { id: 'ward-1', name: 'General Ward A', type: 'General Ward', totalBeds: 30, availableBeds: 8, occupiedBeds: 20, reservedBeds: 2, hospitalId: 'hosp-1' },
    { id: 'ward-2', name: 'General Ward B', type: 'General Ward', totalBeds: 30, availableBeds: 12, occupiedBeds: 16, reservedBeds: 2, hospitalId: 'hosp-1' },
    { id: 'ward-3', name: 'ICU', type: 'ICU', totalBeds: 20, availableBeds: 5, occupiedBeds: 14, reservedBeds: 1, hospitalId: 'hosp-1' },
    { id: 'ward-4', name: 'Emergency Ward', type: 'Emergency', totalBeds: 15, availableBeds: 3, occupiedBeds: 11, reservedBeds: 1, hospitalId: 'hosp-1' },
    { id: 'ward-5', name: 'Pediatrics Ward', type: 'Pediatrics', totalBeds: 25, availableBeds: 7, occupiedBeds: 17, reservedBeds: 1, hospitalId: 'hosp-1' },
    { id: 'ward-6', name: 'Maternity Ward', type: 'Maternity', totalBeds: 20, availableBeds: 6, occupiedBeds: 13, reservedBeds: 1, hospitalId: 'hosp-1' },
    { id: 'ward-7', name: 'Orthopedics Ward', type: 'Orthopedics', totalBeds: 18, availableBeds: 4, occupiedBeds: 13, reservedBeds: 1, hospitalId: 'hosp-1' },
  ]

  cachedWards = wards
  return wards
}

export function generateMockBeds(): Bed[] {
  if (cachedBeds) {
    return cachedBeds
  }

  const beds: Bed[] = []
  const wards = generateMockWards()

  wards.forEach((ward, wardIndex) => {
    for (let i = 1; i <= ward.totalBeds; i++) {
      const bedNumber = `${wardIndex + 1}${String(i).padStart(2, '0')}`
      const status = i <= ward.occupiedBeds ? 'occupied' :
        i <= ward.occupiedBeds + ward.reservedBeds ? 'reserved' :
          i <= ward.occupiedBeds + ward.reservedBeds + 2 ? 'cleaning' :
            'available'

      beds.push({
        id: `bed-${ward.id}-${i}`,
        number: bedNumber,
        wardId: ward.id,
        wardName: ward.name,
        status: status as Bed['status'],
        patientId: status === 'occupied' || status === 'reserved'
          ? `patient-${faker.number.int({ min: 1, max: 100 })}`
          : undefined,
        patientName: status === 'occupied' || status === 'reserved'
          ? faker.person.fullName()
          : undefined,
        admissionDate: status === 'occupied' || status === 'reserved'
          ? faker.date.recent({ days: 30 })
          : undefined,
        expectedDischargeDate: status === 'occupied' || status === 'reserved'
          ? faker.date.future({ years: 0.02 })
          : undefined,
        bedType: ward.type === 'ICU' ? 'ICU' :
          faker.helpers.arrayElement(['General', 'Private', 'Semi-Private']),
        roomNumber: ward.type === 'ICU' ? undefined : `Room ${Math.floor(i / 4) + 1}`,
        hospitalId: ward.hospitalId,
        dailyRate: ward.type === 'ICU' ? 5000 : 1500,
        equipment: ward.type === 'ICU' ? ['Ventilator', 'Monitor'] : ['Oxygen'],
        nurseStation: `NS-${wardIndex + 1}`
      })
    }
  })

  cachedBeds = beds
  return beds
}

export function getMockWards(): Ward[] {
  if (!cachedWards) {
    cachedWards = generateMockWards()
  }
  return cachedWards || []
}

export function getMockBeds(): Bed[] {
  if (!cachedBeds) {
    cachedBeds = generateMockBeds()
  }
  return cachedBeds || []
}

export function getBedsByWard(wardId: string): Bed[] {
  return getMockBeds().filter(bed => bed.wardId === wardId)
}

export function getAvailableBeds(): Bed[] {
  return getMockBeds().filter(bed => bed.status === 'available')
}

export function clearWardCache(): void {
  cachedWards = null
  cachedBeds = null
}

export function addBed(bedData: Partial<Bed>): Bed {
  const beds = getMockBeds()
  const wards = getMockWards()
  const ward = wards.find(w => w.id === bedData.wardId)

  const newBed: Bed = {
    id: `bed-${Date.now()}`,
    number: bedData.number || `${beds.length + 101}`,
    wardId: bedData.wardId!,
    wardName: ward?.name || 'Unknown Ward',
    status: 'available',
    bedType: bedData.bedType || 'General',
    hospitalId: bedData.hospitalId || 'hosp-1',
    dailyRate: bedData.dailyRate,
    equipment: bedData.equipment,
    nurseStation: bedData.nurseStation
  }

  beds.push(newBed)

  // Update ward counts
  if (ward) {
    ward.totalBeds += 1
    ward.availableBeds += 1
  }

  cachedBeds = [...beds]
  cachedWards = [...wards]
  return newBed
}

