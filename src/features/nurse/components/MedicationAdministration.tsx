import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { CriticalAlert } from '@/components/medical/CriticalAlert'
import { CheckCircle, XCircle, Scan, AlertTriangle } from 'lucide-react'
import toast from 'react-hot-toast'

import { getMockPrescriptions } from '@/services/mock/pharmacyService'

interface MedicationAdministrationProps {
  patientId?: string
  patientName?: string
}

export function MedicationAdministration({ patientId, patientName }: MedicationAdministrationProps) {
  const [scannedPatientId, setScannedPatientId] = useState('')
  const [scannedMedicationId, setScannedMedicationId] = useState('')
  const [selectedMedication, setSelectedMedication] = useState<any | null>(null) // Using any for now as Prescription type differs slightly from Schedule

  // Fetch meds for this patient
  const patientMeds = getMockPrescriptions().filter(p => p.patientId === patientId && p.status !== 'Cancelled')

  const [verification, setVerification] = useState({
    rightPatient: false,
    rightDrug: false,
    rightDose: false,
    rightRoute: false,
    rightTime: false,
  })

  // Auto-verify if patientId is passed via props (from Dashboard context)
  useEffect(() => {
    if (patientId && patientName) {
      setScannedPatientId(patientId)
      setVerification(prev => ({ ...prev, rightPatient: true }))
      // Optional: toast.success('Patient context verified: ' + patientName)
    }
  }, [patientId, patientName])

  const handleScanPatient = () => {
    // In real scenario, scanning a barcode returns an ID. 
    // Here we simulate: if input matches patientId OR is empty (bypass), we verify.
    if (scannedPatientId === patientId || scannedPatientId === '12345') {
      setVerification(prev => ({ ...prev, rightPatient: true }))
      toast.success('Patient verified: ' + patientName)
    } else {
      toast.error('Patient ID mismatch. Expected: ' + patientId)
    }
  }

  const handleScanMedication = () => {
    // Simulate med scan
    const med = patientMeds.find(m => m.id === scannedMedicationId || m.items[0].medicationId === scannedMedicationId)
    if (med) {
      setSelectedMedication(med)
      setVerification({ ...verification, rightDrug: true })
      toast.success('Medication verified')
    } else {
      toast.error('Medication not found for this patient')
    }
  }

  const handleAdminister = () => {
    const allVerified = Object.values(verification).every(v => v)
    if (!allVerified) {
      toast.error('Please verify all five rights')
      return
    }

    toast.success('Medication administered successfully')
    // In real app, would update medication schedule status
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Scan className="h-5 w-5" />
            Medication Administration Record (MAR)
          </CardTitle>
          <CardDescription>Five Rights Verification</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <CriticalAlert
            title="Five Rights of Medication Administration"
            message="Verify: Right Patient, Right Drug, Right Dose, Right Route, Right Time"
            type="info"
            dismissible={false}
          />

          <div className="space-y-4">
            {!verification.rightPatient && (
              <div className="space-y-2">
                <Label>1. Scan Patient ID / Barcode</Label>
                <div className="flex gap-2">
                  <Input
                    placeholder="Scan patient barcode"
                    value={scannedPatientId}
                    onChange={(e) => setScannedPatientId(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleScanPatient()}
                  />
                  <Button onClick={handleScanPatient}>
                    <Scan className="mr-2 h-4 w-4" />
                    Scan
                  </Button>
                </div>
              </div>
            )}

            {verification.rightPatient && (
              <div className="flex items-center gap-2 text-green-600 bg-green-50 p-3 rounded-md mb-4">
                <CheckCircle className="h-4 w-4" />
                <span className="text-sm font-medium">Patient Verified: {patientName} (ID: {patientId})</span>
              </div>
            )}

            {selectedMedication && (
              <>
                <div className="space-y-2">
                  <Label>2. Scan Medication Barcode</Label>
                  <div className="flex gap-2">
                    <Input
                      placeholder="Scan medication barcode"
                      value={scannedMedicationId}
                      onChange={(e) => setScannedMedicationId(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleScanMedication()}
                    />
                    <Button onClick={handleScanMedication}>
                      <Scan className="mr-2 h-4 w-4" />
                      Scan
                    </Button>
                  </div>
                </div>

                <Card>
                  <CardHeader>
                    <CardTitle>Medication Details</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Medication:</span>
                      <span className="font-medium">{selectedMedication?.items?.[0]?.medicationName}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Dosage:</span>
                      <span className="font-medium">{selectedMedication?.items?.[0]?.dosage}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Route:</span>
                      <span className="font-medium">{selectedMedication?.items?.[0]?.route}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Frequency:</span>
                      <span className="font-medium">{selectedMedication?.items?.[0]?.frequency}</span>
                    </div>
                  </CardContent>
                </Card>

                <div className="space-y-2">
                  <Label>3. Verify Five Rights</Label>
                  <div className="space-y-2">
                    {[
                      { key: 'rightPatient', label: 'Right Patient' },
                      { key: 'rightDrug', label: 'Right Drug' },
                      { key: 'rightDose', label: 'Right Dose' },
                      { key: 'rightRoute', label: 'Right Route' },
                      { key: 'rightTime', label: 'Right Time' },
                    ].map((item) => (
                      <div key={item.key} className="flex items-center justify-between p-2 border rounded">
                        <span>{item.label}</span>
                        <Button
                          variant={verification[item.key as keyof typeof verification] ? 'default' : 'outline'}
                          size="sm"
                          onClick={() =>
                            setVerification({
                              ...verification,
                              [item.key]: !verification[item.key as keyof typeof verification],
                            })
                          }
                        >
                          {verification[item.key as keyof typeof verification] ? (
                            <CheckCircle className="h-4 w-4" />
                          ) : (
                            <XCircle className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>

                <Button
                  onClick={handleAdminister}
                  className="w-full"
                  size="lg"
                  disabled={!Object.values(verification).every(v => v)}
                >
                  <CheckCircle className="mr-2 h-4 w-4" />
                  Administer Medication
                </Button>
              </>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Medication Schedule for {patientName || 'Unknown'}</CardTitle>
          <CardDescription>Today's medication schedule</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {patientMeds.length === 0 ? (
              <div className="text-center py-4 text-muted-foreground">No active prescriptions</div>
            ) : (
              patientMeds.map((med) => (
                <div
                  key={med.id}
                  className="flex items-center justify-between p-3 border rounded-lg cursor-pointer hover:bg-slate-50"
                  onClick={() => setSelectedMedication(med)}
                >
                  <div>
                    <div className="font-medium">{med.items?.[0]?.medicationName || 'Unknown Drug'}</div>
                    <div className="text-sm text-muted-foreground">
                      {med.items?.[0]?.dosage} • {med.items?.[0]?.route} • {med.items?.[0]?.frequency}
                    </div>
                  </div>
                  <Badge
                    variant={
                      med.status === 'Dispensed' // Map status correctly
                        ? 'default'
                        : 'outline'
                    }
                  >
                    {med.status}
                  </Badge>
                </div>
              )))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

