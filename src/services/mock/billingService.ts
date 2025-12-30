import { faker } from '@faker-js/faker'
import { Invoice, Payment, BillingItem } from '@/types/billing'

// Cache for invoices and payments
let cachedInvoices: Invoice[] | null = null
let cachedPayments: Payment[] | null = null

export function generateMockInvoices(count: number = 500): Invoice[] {
  if (cachedInvoices) {
    return cachedInvoices
  }

  const invoices: Invoice[] = []


  for (let i = 0; i < count; i++) {
    const subtotal = faker.number.float({ min: 500, max: 50000, fractionDigits: 2 })
    const tax = subtotal * 0.18 // 18% GST
    const discount = faker.number.float({ min: 0, max: subtotal * 0.1, fractionDigits: 2 })
    const total = subtotal + tax - discount
    const paidAmount = faker.number.float({ min: 0, max: total, fractionDigits: 2 })

    const status = paidAmount === 0 ? 'Pending' :
      paidAmount < total ? 'Partially Paid' :
        'Paid'

    const categories: BillingItem['category'][] = ['Consultation', 'Procedure', 'Lab', 'Radiology', 'Pharmacy', 'Room', 'Other']
    const descriptions = [
      'Consultation Fee',
      'Lab Test - CBC',
      'X-Ray - Chest',
      'ECG',
      'Ultrasound',
      'Medication',
      'Room Charges',
      'Surgery Charges',
      'Anesthesia',
      'Pathology Test'
    ]

    invoices.push({
      id: `INV-${String(i + 1).padStart(6, '0')}`,
      invoiceNumber: `INV-${new Date().getFullYear()}-${String(i + 1).padStart(6, '0')}`,
      patientId: `patient-${faker.number.int({ min: 1, max: 100 })}`,
      patientName: faker.person.fullName(),
      uhd: `HOSP-${faker.date.recent().toISOString().slice(0, 10).replace(/-/g, '')}-${String(i + 1).padStart(4, '0')}`,
      items: Array.from({ length: faker.number.int({ min: 1, max: 5 }) }, () => {
        const quantity = faker.number.int({ min: 1, max: 5 })
        const unitPrice = faker.number.float({ min: 100, max: 5000, fractionDigits: 2 })
        const itemDiscount = faker.number.float({ min: 0, max: unitPrice * 0.1, fractionDigits: 2 })

        // GST Logic (Simplistic mock)
        const gstRate = faker.helpers.arrayElement([0, 5, 12, 18])
        const taxableAmount = unitPrice - itemDiscount
        const itemTax = taxableAmount * (gstRate / 100)
        const itemTotal = taxableAmount + itemTax

        return {
          id: faker.string.uuid(),
          code: `SRV-${faker.string.alphanumeric(6).toUpperCase()}`,
          hsnCode: `99${faker.string.numeric(4)}`, // Mock SAC code
          description: faker.helpers.arrayElement(descriptions),
          category: faker.helpers.arrayElement(categories),
          quantity,
          unitPrice,
          discount: itemDiscount,
          gstRate,
          tax: itemTax * quantity,
          total: itemTotal * quantity,
        }
      }),
      subtotal,
      tax,
      discount,
      total,
      paid: paidAmount,
      balance: total - paidAmount,
      status,
      createdAt: faker.date.past({ years: 1 }),
      updatedAt: faker.date.recent({ days: 30 }),
      createdBy: `receptionist-${faker.number.int({ min: 1, max: 10 })}`,
      hospitalId: faker.helpers.arrayElement(['hosp-1', 'hosp-2', 'hosp-3', 'hosp-4', 'hosp-5']),
      billType: faker.helpers.arrayElement(['OPD', 'IPD', 'Pharmacy', 'Lab', 'Miscellaneous']),
    })
  }

  cachedInvoices = invoices
  return invoices
}

export function generateMockPayments(count: number = 300): Payment[] {
  if (cachedPayments) {
    return cachedPayments
  }

  const payments: Payment[] = []
  const invoices = generateMockInvoices()

  for (let i = 0; i < count; i++) {
    const invoice = faker.helpers.arrayElement(invoices)
    const amount = faker.number.float({ min: 100, max: invoice.total, fractionDigits: 2 })

    payments.push({
      id: `PAY-${String(i + 1).padStart(6, '0')}`,
      invoiceId: invoice.id,
      amount,
      mode: faker.helpers.arrayElement(['Cash', 'Card', 'UPI', 'Cheque', 'Insurance', 'Corporate']),
      transactionId: faker.helpers.maybe(() => faker.string.alphanumeric(12).toUpperCase(), { probability: 0.8 }),
      referenceNumber: faker.helpers.maybe(() => faker.string.numeric(10), { probability: 0.2 }),
      paidAt: faker.date.recent({ days: 60 }),
      receivedBy: `receptionist-${faker.number.int({ min: 1, max: 10 })}`,
      notes: faker.helpers.maybe(() => faker.lorem.sentence(), { probability: 0.2 }),
    })
  }

  cachedPayments = payments
  return payments
}

export function getMockInvoices(): Invoice[] {
  if (!cachedInvoices) {
    cachedInvoices = generateMockInvoices()
  }
  return cachedInvoices || []
}

export function getMockPayments(): Payment[] {
  if (!cachedPayments) {
    cachedPayments = generateMockPayments()
  }
  return cachedPayments || []
}

export function getInvoicesByPatient(patientId: string): Invoice[] {
  return getMockInvoices().filter(inv => inv.patientId === patientId)
}

export function getPaymentsByInvoice(invoiceId: string): Payment[] {
  return getMockPayments().filter(pay => pay.invoiceId === invoiceId)
}

export function clearBillingCache(): void {
  cachedInvoices = null
  cachedPayments = null
}
