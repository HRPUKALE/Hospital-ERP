import { faker } from '@faker-js/faker'
import { getLabTestCatalog } from './labData'
import { getMockPatients } from './patientData'
import { LabTestOrder, LabResult } from '@/types/medical'

// Cache for lab data
let cachedOrders: LabTestOrder[] | null = null
let cachedResults: LabResult[] | null = null

export function generateMockLabOrders(count: number = 400): LabTestOrder[] {
  if (cachedOrders) {
    return cachedOrders
  }

  const orders: LabTestOrder[] = []
  const statuses: LabTestOrder['status'][] = ['Ordered', 'Collected', 'Processing', 'Completed', 'Cancelled']

  // Use the catalog to ensure we have consistent test codes and names for TAT lookup
  const catalog = getLabTestCatalog()

  for (let i = 0; i < count; i++) {
    const orderDate = faker.date.recent({ days: 30 })
    const status = faker.helpers.arrayElement(statuses)
    const test = faker.helpers.arrayElement(catalog)

    // Use real patients from mock data to ensure ID matching
    const patients = getMockPatients()
    const patient = faker.helpers.arrayElement(patients)

    orders.push({
      id: `LAB-${String(i + 1).padStart(6, '0')}`,
      patientId: patient.id,
      patientName: patient.personalDetails.fullName,
      testId: test.code, // Use actual code like 'CBC'
      testName: test.name,
      category: test.category,
      specimen: test.specimen,
      priority: faker.helpers.arrayElement(['Routine', 'Urgent', 'Stat']),
      instructions: faker.helpers.maybe(() => faker.lorem.sentence(), { probability: 0.3 }),
      orderedBy: `doctor-${faker.number.int({ min: 1, max: 20 })}`,
      orderedAt: orderDate,
      status,
    })
  }

  cachedOrders = orders
  return orders
}

export function generateMockLabResults(count: number = 300): LabResult[] {
  if (cachedResults) {
    return cachedResults
  }

  const results: LabResult[] = []
  const orders = generateMockLabOrders().filter(o => o.status === 'Completed')

  for (let i = 0; i < Math.min(count, orders.length); i++) {
    const order = orders[i]
    if (!order) continue

    const parameters = Array.from({ length: faker.number.int({ min: 3, max: 8 }) }, () => {
      const value = faker.number.float({ min: 1, max: 200, fractionDigits: 2 })
      const normalMin = value * 0.7
      const normalMax = value * 1.3
      const isAbnormal = faker.datatype.boolean({ probability: 0.2 })
      const paramValue = isAbnormal ? (value * faker.helpers.arrayElement([0.5, 1.8])) : value
      const isCritical = faker.datatype.boolean({ probability: 0.1 })
      let paramStatus: 'Normal' | 'High' | 'Low' | 'Critical'

      if (!isAbnormal) {
        paramStatus = 'Normal'
      } else if (isCritical) {
        paramStatus = 'Critical'
      } else {
        paramStatus = paramValue < normalMin ? 'Low' : 'High'
      }

      return {
        name: faker.helpers.arrayElement([
          'Hemoglobin', 'WBC Count', 'RBC Count', 'Platelet Count',
          'Glucose', 'Cholesterol', 'Triglycerides', 'HDL',
          'ALT', 'AST', 'Bilirubin', 'Creatinine', 'Urea'
        ]),
        value: paramValue,
        unit: faker.helpers.arrayElement(['g/dL', 'cells/μL', 'mg/dL', 'U/L', 'μmol/L']),
        normalRange: `${normalMin.toFixed(1)}-${normalMax.toFixed(1)}`,
        status: paramStatus,
      }
    })

    const hasCritical = parameters.some(p => p.status === 'Critical')
    const hasAbnormal = parameters.some(p => p.status === 'High' || p.status === 'Low')
    const resultStatus = hasCritical ? 'Critical' : (hasAbnormal ? 'Abnormal' : 'Normal')
    const reportedAt = faker.date.between({ from: order.orderedAt, to: new Date() })

    results.push({
      id: `RESULT-${String(i + 1).padStart(6, '0')}`,
      orderId: order.id,
      testId: order.testId,
      testName: order.testName,
      parameters,
      result: hasCritical ? 'Critical values detected' : (hasAbnormal ? 'Abnormal values detected' : 'All values within normal range'),
      status: resultStatus,
      reportedBy: `lab-tech-${faker.number.int({ min: 1, max: 12 })}`,
      reportedAt,
      verifiedBy: faker.helpers.maybe(() => `lab-tech-${faker.number.int({ min: 1, max: 12 })}`, { probability: 0.8 }),
      verifiedAt: faker.helpers.maybe(() => faker.date.between({ from: reportedAt, to: new Date() }), { probability: 0.8 }),
    })
  }

  cachedResults = results
  return results
}

export function getMockLabOrders(): LabTestOrder[] {
  if (!cachedOrders) {
    cachedOrders = generateMockLabOrders()
  }
  return cachedOrders || []
}

export function getMockLabResults(): LabResult[] {
  if (!cachedResults) {
    cachedResults = generateMockLabResults()
  }
  return cachedResults || []
}

export function getPendingLabOrders(): LabTestOrder[] {
  return getMockLabOrders().filter(o => o.status === 'Ordered' || o.status === 'Collected' || o.status === 'Processing')
}

export function getLabOrdersByPatient(patientId: string): LabTestOrder[] {
  // Note: In a real implementation, this would filter by patientId
  // For mock data, we return all orders since patientId is not stored in LabTestOrder
  return getMockLabOrders()
}

export function clearLabCache(): void {
  cachedOrders = null
  cachedResults = null
}
