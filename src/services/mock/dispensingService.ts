import { DispensingRecord } from '@/types/medical'

// In-memory storage for dispensing records (in real app, this would be a database)
let dispensingRecords: DispensingRecord[] = []

export function saveDispensingRecord(record: DispensingRecord): void {
    dispensingRecords.push(record)
    console.log('💾 Dispensing record saved:', record)
}

export function getDispensingRecordsByPatient(patientId: string): DispensingRecord[] {
    return dispensingRecords
        .filter(record => record.patientId === patientId)
        .sort((a, b) => new Date(b.dispensedAt).getTime() - new Date(a.dispensedAt).getTime())
}

export function getAllDispensingRecords(): DispensingRecord[] {
    return dispensingRecords.sort((a, b) => new Date(b.dispensedAt).getTime() - new Date(a.dispensedAt).getTime())
}

export function clearDispensingRecords(): void {
    dispensingRecords = []
}

// Generate some mock dispensing records for testing
export function generateMockDispensingRecords(): void {
    const mockRecords: DispensingRecord[] = [
        {
            id: 'DISP-001',
            prescriptionId: 'PRES-000001',
            patientId: 'patient-1',
            patientName: 'John Doe',
            medications: [
                {
                    original: 'Paracetamol 500mg',
                    dispensed: 'Paracetamol 500mg',
                    quantity: 30,
                    substituted: false
                },
                {
                    original: 'Amoxicillin 250mg',
                    dispensed: 'Amoxicillin 250mg',
                    quantity: 21,
                    substituted: false
                }
            ],
            counselingNotes: 'Take with food. Complete the full course of antibiotics.',
            dispensedBy: 'Pharmacist Sarah Johnson',
            dispensedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
            labelPrinted: true
        },
        {
            id: 'DISP-002',
            prescriptionId: 'PRES-000045',
            patientId: 'patient-1',
            patientName: 'John Doe',
            medications: [
                {
                    original: 'Metformin 500mg',
                    dispensed: 'Glucophage 500mg (Generic Metformin)',
                    quantity: 60,
                    substituted: true,
                    reason: 'Original brand out of stock. Dispensing generic equivalent with same active ingredient.'
                }
            ],
            counselingNotes: 'Take twice daily with meals. May cause stomach upset initially.',
            dispensedBy: 'Pharmacist Michael Chen',
            dispensedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 days ago
            labelPrinted: true
        },
        {
            id: 'DISP-003',
            prescriptionId: 'PRES-000089',
            patientId: 'patient-1',
            patientName: 'John Doe',
            medications: [
                {
                    original: 'Amlodipine 5mg',
                    dispensed: 'Amlodipine 5mg',
                    quantity: 30,
                    substituted: false
                }
            ],
            counselingNotes: 'Take once daily in the morning. Monitor blood pressure regularly.',
            dispensedBy: 'Pharmacist Sarah Johnson',
            dispensedAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // 30 days ago
            labelPrinted: true
        }
    ]

    dispensingRecords.push(...mockRecords)
}

// Initialize with mock data
generateMockDispensingRecords()
