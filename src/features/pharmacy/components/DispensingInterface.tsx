import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { checkDrugInteractions } from '@/services/mock/medicationData'
import { DrugInteractionWarning } from '@/components/medical/DrugInteractionWarning'
import { SubstitutionDialog } from './SubstitutionDialog'
import { Prescription, PrescriptionItem } from '@/types/medical'
import { CheckCircle, AlertTriangle, User, AlertOctagon, Info, FileText, Package, Printer, Search, X, RefreshCw } from 'lucide-react'
import toast from 'react-hot-toast'

import { getPendingPrescriptions, dispensePrescription } from '@/services/mock/pharmacyService'
import { patientService } from '@/services/mock/patientService'
import { deductStockByName, getAvailableStock } from '@/services/mock/inventoryService'

const getPendingPrescriptionsData = async (): Promise<Prescription[]> => {
  await new Promise(resolve => setTimeout(resolve, 500))
  return getPendingPrescriptions()
}

export function DispensingInterface() {
  console.log('✅ DispensingInterface loaded - Version 2.0 with Counseling & Partial Dispense')

  const [selectedPrescription, setSelectedPrescription] = useState<Prescription | null>(null)

  const [scannedCode, setScannedCode] = useState('')
  const [counselingNotes, setCounselingNotes] = useState('')
  const [showCounselingDialog, setShowCounselingDialog] = useState(false)
  const [showPrintDialog, setShowPrintDialog] = useState(false)
  const [showVoidDialog, setShowVoidDialog] = useState(false)
  const [voidReason, setVoidReason] = useState('')
  const [searchFilter, setSearchFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [partialDispenseDialog, setPartialDispenseDialog] = useState<{
    show: boolean
    medication: string
    requested: number
    available: number
  } | null>(null)
  const [showSubstitutionDialog, setShowSubstitutionDialog] = useState(false)
  const [substitutionItem, setSubstitutionItem] = useState<PrescriptionItem | null>(null)
  const [substitutions, setSubstitutions] = useState<Map<string, { substitute: string, reason: string }>>(new Map())

  const { data: prescriptions = [], isLoading, refetch } = useQuery({
    queryKey: ['pending-prescriptions'],
    queryFn: getPendingPrescriptionsData,
  })

  // Fetch patient details when a prescription is selected
  const { data: patient } = useQuery({
    queryKey: ['patient', selectedPrescription?.patientId],
    queryFn: () => selectedPrescription ? patientService.getById(selectedPrescription.patientId) : null,
    enabled: !!selectedPrescription?.patientId,
  })

  // Filter prescriptions based on search and status
  const filteredPrescriptions = prescriptions.filter(p => {
    const matchesSearch = searchFilter === '' ||
      p.id.toLowerCase().includes(searchFilter.toLowerCase()) ||
      p.doctorName.toLowerCase().includes(searchFilter.toLowerCase())

    const matchesStatus = statusFilter === 'all' || p.status === statusFilter

    return matchesSearch && matchesStatus
  })

  const handleDispense = async () => {
    if (!selectedPrescription) {
      toast.error('Please select a prescription')
      return
    }

    // Double check safety
    const medicationNames = selectedPrescription.items.map(item => item.medicationName)
    const interactions = checkDrugInteractions(medicationNames)

    // Check allergy conflicts (simple partial match)
    const allergyConflicts = patient?.medical?.knownAllergies?.filter(allergy =>
      medicationNames.some(med => med.toLowerCase().includes(allergy.name.toLowerCase()))
    ) || []

    if (interactions.some(i => i.severity === 'Severe' || i.severity === 'High')) {
      toast.error('Cannot dispense - critical drug interaction detected')
      return
    }

    if (allergyConflicts.length > 0) {
      toast.error('Cannot dispense - patient has allergy to prescribed medication')
      return
    }

    // PROCESS DISPENSING
    // 1. Check Stock Availability
    let stockError = false

    for (const item of selectedPrescription.items) {
      const qty = item.quantity || 1
      const available = getAvailableStock(item.medicationName)

      if (available === 0) {
        toast.error(`${item.medicationName} is out of stock`)
        stockError = true
        break
      } else if (available < qty) {
        // Partial stock available
        setPartialDispenseDialog({
          show: true,
          medication: item.medicationName,
          requested: qty,
          available: available
        })
        return // Wait for user decision
      }
    }

    if (stockError) return

    // 2. Show counseling notes dialog
    setShowCounselingDialog(true)
  }

  const completeFinalDispense = async () => {
    if (!selectedPrescription) return

    // Deduct inventory
    for (const item of selectedPrescription.items) {
      const qty = item.quantity || 1
      deductStockByName(item.medicationName, qty)
    }

    // Update prescription status
    await new Promise(resolve => setTimeout(resolve, 500))
    dispensePrescription(selectedPrescription.id)

    // Log dispensing record (in real system, would save to database)
    const dispensingRecord = {
      id: `DISP-${Date.now()}`,
      prescriptionId: selectedPrescription.id,
      patientId: selectedPrescription.patientId,
      patientName: patient?.personalDetails.fullName || 'Unknown',
      medications: selectedPrescription.items.map(item => {
        const sub = substitutions.get(item.medicationName)
        return {
          original: item.medicationName,
          dispensed: sub?.substitute || item.medicationName,
          quantity: item.quantity || 1,
          substituted: !!sub,
          reason: sub?.reason
        }
      }),
      counselingNotes: counselingNotes.trim(),
      dispensedBy: 'Current Pharmacist', // In real app, would use auth context
      dispensedAt: new Date(),
      labelPrinted: false
    }

    console.log('📋 Dispensing Record:', dispensingRecord)

    toast.success('Prescription verified & dispensed successfully')

    // Show print dialog
    setShowCounselingDialog(false)
    setShowPrintDialog(true)
  }

  const handlePrintLabel = () => {
    if (!selectedPrescription || !patient) return

    // In a real system, this would send to a label printer
    const labelData = {
      patientName: patient.personalDetails.fullName,
      patientUHD: patient.uhd,
      medications: selectedPrescription.items.map(item => ({
        name: item.medicationName,
        dosage: item.dosage,
        frequency: item.frequency,
        duration: item.duration,
        instructions: item.instructions || 'Take as directed'
      })),
      counselingNotes: counselingNotes,
      dispensedDate: new Date().toLocaleDateString(),
      pharmacist: 'Current Pharmacist'
    }

    console.log('🖨️ Printing Label:', labelData)
    toast.success('Label sent to printer')

    // Reset and close
    setShowPrintDialog(false)
    setCounselingNotes('')
    setSelectedPrescription(null)
    refetch()
  }

  const handleVoidPrescription = () => {
    if (!selectedPrescription) return
    setShowVoidDialog(true)
  }

  const confirmVoid = () => {
    if (!voidReason.trim()) {
      toast.error('Please provide a reason for voiding')
      return
    }

    console.log('❌ Voiding Prescription:', {
      prescriptionId: selectedPrescription?.id,
      reason: voidReason,
      voidedBy: 'Current Pharmacist',
      voidedAt: new Date().toISOString()
    })

    toast.success('Prescription voided successfully')
    setShowVoidDialog(false)
    setVoidReason('')
    setSelectedPrescription(null)
    refetch()
  }

  const handlePartialDispense = (dispensePartial: boolean) => {
    if (!partialDispenseDialog) return

    if (dispensePartial) {
      // Proceed with partial quantity
      toast.success(`Dispensing ${partialDispenseDialog.available} of ${partialDispenseDialog.requested} ${partialDispenseDialog.medication}`)
      setPartialDispenseDialog(null)
      setShowCounselingDialog(true)
    } else {
      // Cancel and flag for doctor
      toast('Prescription flagged for review due to insufficient stock', { icon: 'ℹ️' })
      setPartialDispenseDialog(null)
    }
  }

  const handleScan = () => {
    const prescription = prescriptions.find(p => p.id === scannedCode)
    if (prescription) {
      setSelectedPrescription(prescription)
      toast.success('Prescription found')
      setScannedCode('')
    } else {
      toast.error('Prescription not found')
    }
  }

  const handleSubstitute = (item: PrescriptionItem) => {
    setSubstitutionItem(item)
    setShowSubstitutionDialog(true)
  }

  const handleConfirmSubstitution = (substituteMedication: string, reason: string) => {
    if (!substitutionItem) return

    const newSubstitutions = new Map(substitutions)
    newSubstitutions.set(substitutionItem.medicationName, {
      substitute: substituteMedication,
      reason: reason
    })
    setSubstitutions(newSubstitutions)

    toast.success(`${substitutionItem.medicationName} will be substituted with ${substituteMedication}`)
    setShowSubstitutionDialog(false)
    setSubstitutionItem(null)
  }

  return (
    <div className="space-y-6">
      {/* Scanner & Search Bar */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="bg-muted/40">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Prescription Scanner</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2">
              <Input
                placeholder="Scan barcode (e.g., PRES-000001)"
                value={scannedCode}
                onChange={(e) => setScannedCode(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleScan()}
                className="bg-background"
              />
              <Button onClick={handleScan}>Scan</Button>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-muted/40">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Search & Filter</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by ID or Doctor..."
                  value={searchFilter}
                  onChange={(e) => setSearchFilter(e.target.value)}
                  className="pl-8 bg-background"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[140px] bg-background">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="Pending">Pending</SelectItem>
                  <SelectItem value="Dispensed">Dispensed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Column: Pending List */}
        <div className="lg:col-span-4 space-y-4">
          <Card className="h-[calc(100vh-380px)] flex flex-col">
            <CardHeader className="py-4">
              <CardTitle className="text-lg">Worklist</CardTitle>
              <CardDescription>{filteredPrescriptions.length} prescription(s)</CardDescription>
            </CardHeader>
            <CardContent className="flex-1 overflow-y-auto p-0">
              {isLoading ? (
                <div className="text-center py-8 text-muted-foreground">Loading...</div>
              ) : filteredPrescriptions.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  {searchFilter || statusFilter !== 'all' ? 'No matching prescriptions' : 'No pending prescriptions'}
                </div>
              ) : (
                <div className="divide-y">
                  {filteredPrescriptions.map((prescription) => (
                    <div
                      key={prescription.id}
                      className={`p-4 cursor-pointer transition-colors hover:bg-muted/50 ${selectedPrescription?.id === prescription.id ? 'bg-primary/5 border-l-4 border-l-primary' : ''
                        }`}
                      onClick={() => setSelectedPrescription(prescription)}
                    >
                      <div className="flex justify-between items-start mb-1">
                        <span className="font-medium text-sm">{prescription.id}</span>
                        <Badge variant="outline" className="text-xs">{prescription.status}</Badge>
                      </div>
                      <div className="text-sm font-medium">{prescription.doctorName}</div>
                      <div className="text-xs text-muted-foreground mt-1">
                        {prescription.items.length} items • {new Date(prescription.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Details & Verification */}
        <div className="lg:col-span-8">
          {selectedPrescription ? (
            <div className="space-y-6">
              {/* Patient Safety Panel */}
              <Card className="border-l-4 border-l-blue-500">
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2">
                    <User className="h-5 w-5 text-blue-500" />
                    <CardTitle className="text-lg">Patient Safety Check</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  {patient ? (
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <div className="text-sm font-medium text-muted-foreground">Patient</div>
                        <div className="font-semibold text-lg">{patient.personalDetails.fullName}</div>
                        <div className="text-sm">{patient.personalDetails.age} Years • {patient.personalDetails.gender} • {patient.uhd}</div>
                      </div>
                      <div className="sm:text-right">
                        <div className="text-sm font-medium text-muted-foreground">Allergies</div>
                        {patient.medical?.knownAllergies && patient.medical.knownAllergies.length > 0 ? (
                          <div className="flex flex-wrap gap-1 mt-1 sm:justify-end">
                            {patient.medical.knownAllergies.map((allergy, i) => (
                              <Badge key={i} variant="destructive" className="flex items-center gap-1">
                                <AlertOctagon className="h-3 w-3" /> {allergy.name}
                              </Badge>
                            ))}
                          </div>
                        ) : (
                          <div className="text-sm text-green-600 flex items-center gap-1 sm:justify-end">
                            <CheckCircle className="h-4 w-4" /> No known allergies
                          </div>
                        )}
                      </div>
                      <div className="col-span-2 pt-2 border-t mt-2">
                        <div className="text-sm font-medium text-muted-foreground mb-1">Chronic Conditions</div>
                        <div className="flex flex-wrap gap-2">
                          {patient.medical?.chronicConditions && patient.medical.chronicConditions.length > 0 ? (
                            patient.medical.chronicConditions.map((cond, i) => (
                              <Badge key={i} variant="secondary">{cond}</Badge>
                            ))
                          ) : (
                            <span className="text-sm text-muted-foreground">None</span>
                          )}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="py-4 text-center text-muted-foreground">Loading patient details...</div>
                  )}
                </CardContent>
              </Card>

              {/* Prescription Items */}
              <Card>
                <CardHeader>
                  <CardTitle>Prescription Order</CardTitle>
                  <CardDescription>
                    Prescribed by {selectedPrescription.doctorName} for {selectedPrescription.diagnosis?.join(', ') || 'General consultation'}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    {selectedPrescription.items.map((item, idx) => {
                      const medicationNames = selectedPrescription.items.map(i => i.medicationName)
                      const interactions = checkDrugInteractions(medicationNames)
                      const hasInteraction = interactions.some(i => i.withDrug === item.medicationName)
                      const hasAllergy = patient?.medical?.knownAllergies?.some(
                        a => item.medicationName.toLowerCase().includes(a.name.toLowerCase())
                      ) || false
                      const availableStock = getAvailableStock(item.medicationName)
                      const qty = item.quantity || 1

                      return (
                        <div key={idx} className={`p-4 border rounded-lg ${hasAllergy ? 'border-red-200 bg-red-50' : ''}`}>
                          <div className="flex items-start justify-between">
                            <div className="space-y-1 flex-1">
                              <div className="font-semibold text-lg flex items-center gap-2 flex-wrap">
                                {item.medicationName}
                                {hasAllergy && <Badge variant="destructive">ALLERGY WARNING</Badge>}
                              </div>
                              <div className="text-sm text-muted-foreground">
                                {item.dosage} • {item.frequency} • {item.duration}
                              </div>
                              <div className="text-sm bg-muted inline-block px-2 py-1 rounded mt-1">
                                {item.instructions || "No special instructions"}
                              </div>
                              <div className="flex items-center gap-2 mt-2">
                                <Package className="h-4 w-4 text-muted-foreground" />
                                <span className="text-sm">
                                  Requested: <strong>{qty}</strong> • Available:
                                  <strong className={availableStock < qty ? 'text-orange-600' : 'text-green-600'}>
                                    {' '}{availableStock}
                                  </strong>
                                </span>
                              </div>

                              {/* Show substitution if exists */}
                              {substitutions.has(item.medicationName) && (
                                <div className="mt-3 p-3 bg-orange-50 border border-orange-200 rounded-lg">
                                  <div className="flex items-center gap-2 mb-1">
                                    <RefreshCw className="h-4 w-4 text-orange-600" />
                                    <span className="text-sm font-medium text-orange-900">Substitution Applied</span>
                                  </div>
                                  <p className="text-sm">
                                    <strong>Will dispense:</strong> {substitutions.get(item.medicationName)?.substitute}
                                  </p>
                                  <p className="text-xs text-muted-foreground mt-1">
                                    {substitutions.get(item.medicationName)?.reason}
                                  </p>
                                </div>
                              )}

                              {/* Substitute button */}
                              {!substitutions.has(item.medicationName) && availableStock === 0 && (
                                <div className="mt-2">
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleSubstitute(item)}
                                    className="border-orange-200 hover:bg-orange-50 text-orange-700"
                                  >
                                    <RefreshCw className="h-4 w-4 mr-1" />
                                    Substitute Medication
                                  </Button>
                                </div>
                              )}
                            </div>
                            <div className="flex flex-col items-end gap-2">
                              {hasInteraction && (
                                <Badge variant="outline" className="text-yellow-600 border-yellow-200 bg-yellow-50">
                                  <AlertTriangle className="h-3 w-3 mr-1" /> Interaction
                                </Badge>
                              )}
                              {hasAllergy && (
                                <Badge variant="outline" className="text-red-600 border-red-200 bg-red-50">
                                  <AlertOctagon className="h-3 w-3 mr-1" /> Allergy
                                </Badge>
                              )}
                              {!hasInteraction && !hasAllergy && (
                                <Badge variant="outline" className="text-green-600 border-green-200 bg-green-50">
                                  <CheckCircle className="h-3 w-3 mr-1" /> Clear
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>

                  <DrugInteractionWarning
                    interactions={checkDrugInteractions(selectedPrescription.items.map(i => i.medicationName))}
                  />

                  <Separator />

                  <div className="flex gap-3">
                    <Button
                      variant="outline"
                      className="flex-1 border-red-200 hover:bg-red-50 hover:text-red-700"
                      onClick={handleVoidPrescription}
                    >
                      <X className="mr-2 h-4 w-4" />
                      Void / Return
                    </Button>
                    <Button variant="outline" className="flex-1">
                      <AlertTriangle className="mr-2 h-4 w-4" />
                      Flag Doctor
                    </Button>
                    <Button onClick={handleDispense} className="flex-[2]" size="lg">
                      <CheckCircle className="mr-2 h-4 w-4" />
                      Verify & Dispense
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          ) : (
            <div className="h-[400px] flex items-center justify-center border-2 border-dashed rounded-lg text-muted-foreground bg-muted/10">
              <div className="text-center">
                <Info className="h-10 w-10 mx-auto mb-2 opacity-50" />
                <p>Select a prescription from the worklist to start verification.</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Patient Counseling Dialog */}
      <Dialog open={showCounselingDialog} onOpenChange={setShowCounselingDialog}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Patient Counseling Notes
            </DialogTitle>
            <DialogDescription>
              Add instructions or warnings for the patient. These will be printed on the label and saved in the dispensing record.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="counseling">Counseling Instructions</Label>
              <Textarea
                id="counseling"
                placeholder="e.g., Take with food. Avoid alcohol. May cause drowsiness - do not drive."
                value={counselingNotes}
                onChange={(e) => setCounselingNotes(e.target.value)}
                rows={5}
                className="resize-none"
              />
            </div>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <p className="text-sm text-blue-800">
                <strong>Tip:</strong> Include common side effects, food interactions, and activity restrictions.
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCounselingDialog(false)}>
              Cancel
            </Button>
            <Button onClick={completeFinalDispense}>
              <CheckCircle className="mr-2 h-4 w-4" />
              Complete Dispensing
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Print Label Dialog */}
      <Dialog open={showPrintDialog} onOpenChange={setShowPrintDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Printer className="h-5 w-5" />
              Print Medication Label
            </DialogTitle>
            <DialogDescription>
              Dispensing completed successfully. Print label for patient?
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <div className="bg-muted rounded-lg p-4 space-y-2 text-sm">
              <p><strong>Patient:</strong> {patient?.personalDetails.fullName}</p>
              <p><strong>UHD:</strong> {patient?.uhd}</p>
              <p><strong>Medications:</strong> {selectedPrescription?.items.length} item(s)</p>
              {counselingNotes && (
                <div className="pt-2 border-t">
                  <p className="font-medium">Instructions:</p>
                  <p className="text-muted-foreground">{counselingNotes}</p>
                </div>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setShowPrintDialog(false)
              setCounselingNotes('')
              setSelectedPrescription(null)
              refetch()
            }}>
              Skip
            </Button>
            <Button onClick={handlePrintLabel}>
              <Printer className="mr-2 h-4 w-4" />
              Print Label
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Void Prescription Dialog */}
      <Dialog open={showVoidDialog} onOpenChange={setShowVoidDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-600">
              <X className="h-5 w-5" />
              Void Prescription
            </DialogTitle>
            <DialogDescription>
              This will cancel the prescription and prevent dispensing. Please provide a reason.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="voidReason">Reason for Voiding</Label>
              <Textarea
                id="voidReason"
                placeholder="e.g., Patient declined medication, Doctor requested cancellation, Duplicate order"
                value={voidReason}
                onChange={(e) => setVoidReason(e.target.value)}
                rows={3}
                className="resize-none"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setShowVoidDialog(false)
              setVoidReason('')
            }}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={confirmVoid}>
              <X className="mr-2 h-4 w-4" />
              Confirm Void
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Partial Dispense Dialog */}
      <Dialog open={partialDispenseDialog?.show || false} onOpenChange={(open) => !open && setPartialDispenseDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-orange-600">
              <AlertTriangle className="h-5 w-5" />
              Insufficient Stock
            </DialogTitle>
            <DialogDescription>
              The requested quantity is not available in inventory.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
              <p className="font-medium">{partialDispenseDialog?.medication}</p>
              <div className="mt-2 space-y-1 text-sm">
                <p>Requested: <strong>{partialDispenseDialog?.requested}</strong></p>
                <p>Available: <strong className="text-orange-600">{partialDispenseDialog?.available}</strong></p>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              You can dispense the available quantity and notify the patient, or flag this prescription for the doctor to review alternative options.
            </p>
          </div>
          <DialogFooter className="flex-col sm:flex-row gap-2">
            <Button variant="outline" onClick={() => handlePartialDispense(false)} className="w-full sm:w-auto">
              Flag for Doctor
            </Button>
            <Button onClick={() => handlePartialDispense(true)} className="w-full sm:w-auto">
              Dispense {partialDispenseDialog?.available} (Partial)
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Substitution Dialog */}
      {substitutionItem && (
        <SubstitutionDialog
          open={showSubstitutionDialog}
          onOpenChange={setShowSubstitutionDialog}
          originalMedication={substitutionItem}
          onConfirm={handleConfirmSubstitution}
        />
      )}
    </div>
  )
}
