export interface BillingItem {
  id: string
  code: string
  hsnCode?: string // Service Accounting Code / HSN
  description: string
  category: 'Consultation' | 'Procedure' | 'Lab' | 'Radiology' | 'Pharmacy' | 'Room' | 'Other'
  quantity: number
  unitPrice: number
  discount: number
  gstRate?: number // 0, 5, 12, 18, 28
  tax: number // Calculated tax amount
  total: number
}

export interface Invoice {
  id: string
  invoiceNumber: string
  patientId: string
  patientName: string
  uhd: string
  items: BillingItem[]
  subtotal: number
  discount: number
  taxDetails?: {
    cgst: number
    sgst: number
    igst: number
  }
  tax: number // Total tax
  total: number
  paid: number
  balance: number
  status: 'Draft' | 'Pending' | 'Partially Paid' | 'Paid' | 'Cancelled'
  paymentMode?: 'Cash' | 'Card' | 'UPI' | 'Insurance' | 'Corporate'
  insuranceDetails?: {
    provider: string
    policyNumber: string
    approvedAmount: number
    copay: number
  }
  createdAt: Date
  updatedAt: Date
  createdBy: string
  hospitalId: string
  gstin?: string // Hospital's GSTIN

  // Logical Fields
  referringDoctor?: string
  notes?: string
  billType: 'OPD' | 'IPD' | 'Pharmacy' | 'Lab' | 'Miscellaneous'
  discountReason?: string
}

export interface Payment {
  id: string
  invoiceId: string
  amount: number
  mode: 'Cash' | 'Card' | 'UPI' | 'Cheque' | 'Insurance' | 'Corporate'
  transactionId?: string
  referenceNumber?: string
  paidAt: Date
  receivedBy: string
  notes?: string
}

export interface InsuranceClaim {
  id: string
  invoiceId: string
  patientId: string
  provider: string
  policyNumber: string
  claimAmount: number
  approvedAmount?: number
  status: 'Submitted' | 'Under Review' | 'Approved' | 'Rejected' | 'Partially Approved'
  submittedAt: Date
  processedAt?: Date
  rejectionReason?: string
}

