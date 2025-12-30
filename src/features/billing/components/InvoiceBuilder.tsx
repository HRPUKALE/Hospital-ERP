import { useState, useEffect, useRef } from 'react'
import { useAuthStore } from '@/store/authStore'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { getCPTCodes, findCPTByCode, CPTCode } from '@/services/mock/billingData'
import { BillingItem, Invoice } from '@/types/billing'
import { formatCurrency } from '@/lib/utils'
import { Plus, X, Receipt, Search, ChevronDown } from 'lucide-react'
import toast from 'react-hot-toast'

interface InvoiceBuilderProps {
  patientId?: string
  patientName?: string
  onInvoiceGenerated?: (invoice: Invoice) => void
}

export function InvoiceBuilder({ patientId, patientName, onInvoiceGenerated }: InvoiceBuilderProps) {
  const { user } = useAuthStore()
  const [items, setItems] = useState<BillingItem[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCode, setSelectedCode] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [discount, setDiscount] = useState(0)
  const [paymentMode, setPaymentMode] = useState<Invoice['paymentMode']>('Cash')
  const [referringDoctor, setReferringDoctor] = useState('')
  const [notes, setNotes] = useState('')
  const [insuranceProvider, setInsuranceProvider] = useState('')
  const [policyNumber, setPolicyNumber] = useState('')
  const [billType, setBillType] = useState<Invoice['billType']>('OPD')
  const [discountReason, setDiscountReason] = useState('')
  const [showDropdown, setShowDropdown] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const cptCodes = getCPTCodes()
  
  // Filter codes based on search query
  const filteredCodes = cptCodes.filter(code =>
    !searchQuery || 
    code.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
    code.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    code.category.toLowerCase().includes(searchQuery.toLowerCase())
  )

  // Group codes by category
  const groupedCodes = filteredCodes.reduce((acc, code) => {
    if (!acc[code.category]) {
      acc[code.category] = []
    }
    acc[code.category].push(code)
    return acc
  }, {} as Record<string, CPTCode[]>)

  const categories = Object.keys(groupedCodes).sort()

  // Auto-select if there's an exact code match
  useEffect(() => {
    if (searchQuery) {
      const exactCodeMatch = cptCodes.find(code => 
        code.code.toLowerCase() === searchQuery.toLowerCase().trim()
      )
      if (exactCodeMatch) {
        setSelectedCode(exactCodeMatch.code)
      }
    } else {
      setSelectedCode('')
    }
  }, [searchQuery, cptCodes])

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(event.target as Node)
      ) {
        setShowDropdown(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  const subtotal = items.reduce((sum, item) => sum + (item.unitPrice * item.quantity), 0)
  const totalDiscount = items.reduce((sum, item) => sum + item.discount, 0) + discount
  const totalTax = items.reduce((sum, item) => sum + item.tax, 0)
  const total = subtotal - totalDiscount + totalTax

  // GST Breakdown (Intra-state assumption)
  const cgst = totalTax / 2
  const sgst = totalTax / 2

  const handleAddItem = () => {
    let codeToUse = selectedCode
    
    // If no code is selected, try to find a match from search query
    if (!codeToUse && searchQuery) {
      // Try exact code match first
      const exactMatch = cptCodes.find(code => 
        code.code.toLowerCase() === searchQuery.toLowerCase().trim()
      )
      if (exactMatch) {
        codeToUse = exactMatch.code
      } else if (filteredCodes.length === 1) {
        // If only one match, use it
        codeToUse = filteredCodes[0].code
      } else {
        toast.error('Please select a service from the dropdown')
        return
      }
    }
    
    if (!codeToUse) {
      toast.error('Please select a service')
      return
    }

    const cpt = findCPTByCode(codeToUse)
    if (!cpt) {
      toast.error('Service code not found')
      return
    }

    const itemTotal = cpt.price * quantity
    const itemDiscount = (itemTotal * discount) / 100

    // GST Logic
    let gstRate = 18 // Default
    if (cpt.category === 'Room' && cpt.price > 5000) {
      gstRate = 18 // Luxury room usually 18%; < 5000 is 5% or exempt. Let's assume 18 for high value.
      // Correction: Clinical Establishment exemption is complex. Let's stick to standard 18% for services, 
      // or 5% for specific items. For simplicity in mock:
    }
    // Mock 5% for some categories if needed, but 18% is safe default for "Services".

    const taxableAmount = itemTotal - itemDiscount
    const itemTax = taxableAmount * (gstRate / 100)

    const newItem: BillingItem = {
      id: `item-${Date.now()}`,
      code: cpt.code,
      hsnCode: '9993', // Default Hospital Services SAC
      description: cpt.description,
      category: cpt.category as any,
      quantity,
      unitPrice: cpt.price,
      discount: itemDiscount,
      gstRate,
      tax: itemTax,
      total: taxableAmount + itemTax,
    }

    setItems([...items, newItem])
    setSelectedCode('')
    setSearchQuery('')
    setQuantity(1)
    setDiscount(0)
    toast.success('Item added')
  }

  const handleRemoveItem = (id: string) => {
    setItems(items.filter(item => item.id !== id))
  }

  const handleGenerateInvoice = () => {
    if (items.length === 0) {
      toast.error('Please add at least one item')
      return
    }

    if (paymentMode === 'Insurance' && (!insuranceProvider || !policyNumber)) {
      toast.error('Please accept insurance details')
      return
    }

    const invoice: Invoice = {
      id: `inv-${Date.now()}`,
      invoiceNumber: `INV-${Date.now()}`,
      patientId: patientId || 'patient-1',
      patientName: patientName || 'Patient Name',
      uhd: 'UHD-123456',
      items,
      subtotal,
      discount: totalDiscount,
      taxDetails: {
        cgst,
        sgst,
        igst: 0,
      },
      tax: totalTax,
      total,
      paid: 0,
      balance: total,
      status: 'Pending',
      paymentMode,
      billType,
      discountReason: totalDiscount > 0 ? discountReason : undefined,
      insuranceDetails: paymentMode === 'Insurance' ? {
        provider: insuranceProvider,
        policyNumber: policyNumber,
        approvedAmount: 0,
        copay: 0
      } : undefined,
      referringDoctor,
      notes,
      createdAt: new Date(),
      updatedAt: new Date(),
      createdBy: user?.id || 'receptionist-1',
      hospitalId: user?.hospitalId || 'hosp-1',
      gstin: '27AAAAA0000A1Z5', // Mock GSTIN
    }

    onInvoiceGenerated?.(invoice)
    toast.success('Invoice generated successfully')
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Bill Configuration</CardTitle>
          <CardDescription>Setup invoice type and patient details</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Bill Type</Label>
              <Select value={billType} onValueChange={(value) => setBillType(value as any)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="OPD">Outpatient (OPD)</SelectItem>
                  <SelectItem value="IPD">Inpatient (IPD)</SelectItem>
                  <SelectItem value="Pharmacy">Pharmacy</SelectItem>
                  <SelectItem value="Lab">Laboratory</SelectItem>
                  <SelectItem value="Miscellaneous">Miscellaneous</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Patient Information</Label>
              <div className="p-2 border rounded bg-muted/30 text-sm">
                {patientName ? `${patientName} (${patientId})` : 'Walk-in / General Patient'}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Add Billing Items</CardTitle>
          <CardDescription>Search and add services to invoice</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2 relative">
            <Label>Search Service</Label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                ref={inputRef}
                placeholder="Type service code or description, or click to browse..."
                value={searchQuery}
                onChange={(e) => {
                  const value = e.target.value
                  setSearchQuery(value)
                  setShowDropdown(true)
                  // Clear selected code when search query is cleared
                  if (!value) {
                    setSelectedCode('')
                  }
                }}
                onFocus={() => {
                  setShowDropdown(true)
                }}
                className="pl-10 pr-10"
              />
              <button
                type="button"
                onClick={() => setShowDropdown(!showDropdown)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <ChevronDown className={`h-4 w-4 transition-transform ${showDropdown ? 'rotate-180' : ''}`} />
              </button>
            </div>
            
            {showDropdown && (
              <div
                ref={dropdownRef}
                className="absolute z-50 w-full mt-1 border rounded-md bg-background shadow-lg max-h-96 overflow-y-auto"
              >
                {filteredCodes.length === 0 ? (
                  <div className="p-4 text-sm text-muted-foreground text-center">
                    No services found matching "{searchQuery}"
                  </div>
                ) : (
                  <div className="py-2">
                    {categories.map((category) => (
                      <div key={category} className="mb-2">
                        <div className="px-3 py-2 bg-muted/50 text-xs font-semibold text-muted-foreground uppercase tracking-wide sticky top-0">
                          {category} ({groupedCodes[category].length})
                        </div>
                        <div className="divide-y">
                          {groupedCodes[category].map((code) => (
                            <div
                              key={code.code}
                              className={`px-3 py-2 cursor-pointer transition-colors hover:bg-accent ${
                                selectedCode === code.code ? 'bg-accent border-l-4 border-l-primary' : ''
                              }`}
                              onClick={() => {
                                setSelectedCode(code.code)
                                setSearchQuery(`${code.code} - ${code.description}`)
                                setShowDropdown(false)
                              }}
                            >
                              <div className="flex items-start justify-between">
                                <div className="flex-1">
                                  <div className="font-medium text-sm">
                                    <span className="text-primary font-mono">{code.code}</span>
                                    {' - '}
                                    <span>{code.description}</span>
                                  </div>
                                  <div className="text-xs text-muted-foreground mt-1">
                                    {code.category}
                                  </div>
                                </div>
                                <div className="ml-4 text-sm font-semibold">
                                  {formatCurrency(code.price)}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Quantity</Label>
              <Input
                type="number"
                min="1"
                value={quantity}
                onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
              />
            </div>
            <div className="space-y-2">
              <Label>Discount (%)</Label>
              <Input
                type="number"
                min="0"
                max="100"
                value={discount}
                onChange={(e) => setDiscount(parseFloat(e.target.value) || 0)}
              />
            </div>
          </div>

          {discount > 0 && (
            <div className="space-y-2">
              <Label>Discount Reason</Label>
              <Input
                placeholder="e.g. Senior Citizen, Staff Discount..."
                value={discountReason}
                onChange={(e) => setDiscountReason(e.target.value)}
              />
            </div>
          )}

          <Button onClick={handleAddItem} className="w-full">
            <Plus className="mr-2 h-4 w-4" />
            Add Item
          </Button>
        </CardContent>
      </Card>

      {items.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Invoice Items ({items.length})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              {items.map((item) => (
                <div key={item.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex-1">
                    <div className="font-medium">{item.description}</div>
                    <div className="text-sm text-muted-foreground">
                      {item.code} • Qty: {item.quantity} • {formatCurrency(item.unitPrice)} each
                    </div>
                  </div>
                  <div className="text-right mr-4">
                    <div className="font-semibold">{formatCurrency(item.total)}</div>
                    {item.discount > 0 && (
                      <div className="text-xs text-muted-foreground">
                        Discount: {formatCurrency(item.discount)}
                      </div>
                    )}
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleRemoveItem(item.id)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>

            <div className="border-t pt-4 space-y-2">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>Discount:</span>
                <span className="text-green-600">-{formatCurrency(totalDiscount)}</span>
              </div>
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>CGST:</span>
                <span>{formatCurrency(cgst)}</span>
              </div>
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>SGST:</span>
                <span>{formatCurrency(sgst)}</span>
              </div>
              <div className="flex justify-between font-medium">
                <span>Total Tax:</span>
                <span>{formatCurrency(totalTax)}</span>
              </div>
              <div className="flex justify-between text-lg font-bold border-t pt-2">
                <span>Total:</span>
                <span>{formatCurrency(total)}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Referring Doctor</Label>
                <Input
                  value={referringDoctor}
                  onChange={(e) => setReferringDoctor(e.target.value)}
                  placeholder="Dr. Name (Optional)"
                />
              </div>
              <div className="space-y-2">
                <Label>Payment Mode</Label>
                <Select value={paymentMode || 'Cash'} onValueChange={(value) => setPaymentMode(value as any)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Cash">Cash</SelectItem>
                    <SelectItem value="Card">Card</SelectItem>
                    <SelectItem value="UPI">UPI</SelectItem>
                    <SelectItem value="Insurance">Insurance</SelectItem>
                    <SelectItem value="Corporate">Corporate</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {paymentMode === 'Insurance' && (
              <div className="grid grid-cols-2 gap-4 p-4 border rounded-md bg-muted/50">
                <div className="space-y-2">
                  <Label>Insurance Provider *</Label>
                  <Input
                    value={insuranceProvider}
                    onChange={(e) => setInsuranceProvider(e.target.value)}
                    placeholder="Provider Name"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Policy Number *</Label>
                  <Input
                    value={policyNumber}
                    onChange={(e) => setPolicyNumber(e.target.value)}
                    placeholder="Policy #"
                  />
                </div>
              </div>
            )}

            <div className="space-y-2">
              <Label>Invoice Notes</Label>
              <Input
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Additional notes for the invoice..."
              />
            </div>

            <Button onClick={handleGenerateInvoice} className="w-full" size="lg">
              <Receipt className="mr-2 h-4 w-4" />
              Generate Invoice
            </Button>
          </CardContent>
        </Card>
      )
      }
    </div >
  )
}

