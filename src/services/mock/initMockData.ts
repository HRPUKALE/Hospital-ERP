// Initialize all mock data on import to ensure it's available immediately
import { getMockPatients } from './patientData'
import { getMockAppointments } from './appointmentData'
import { getMockInvoices } from './billingService'
import { getMockPrescriptions } from './pharmacyService'
import { getMockLabOrders } from './labService'
import { getMockInventory } from './inventoryService'
import { getMockBeds, getMockWards } from './wardService'
import { getMockUsers } from './staffData'
import { getMockAuditLogs } from './auditData'

// Pre-generate all mock data to ensure it's available
export function initializeMockData() {
  try {
    getMockPatients()
    getMockAppointments()
    getMockInvoices()
    getMockPrescriptions()
    getMockLabOrders()
    getMockInventory()
    getMockBeds()
    getMockWards()
    getMockUsers()
    getMockAuditLogs()
  } catch (error) {
    console.error('Error initializing mock data:', error)
  }
}

// Initialize immediately
initializeMockData()

