import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { getMedicationDatabase, checkDrugInteractions, findMedicationByName } from '@/services/mock/medicationData'
import { DrugInteractionWarning } from '@/components/medical/DrugInteractionWarning'
import { AllergyOverrideDialog } from '@/components/medical/AllergyOverrideDialog'
import { DrugInteractionOverrideDialog } from '@/components/medical/DrugInteractionOverrideDialog'
import { PrescriptionItem } from '@/types/medical'
import { X, Plus } from 'lucide-react'
import toast from 'react-hot-toast'
import { usePermissions } from '@/hooks/usePermissions'

interface PrescriptionBuilderProps {
  onPrescriptionChange: (items: PrescriptionItem[]) => void
  patientAllergies?: string[]
}

export function PrescriptionBuilder({ onPrescriptionChange, patientAllergies = [] }: PrescriptionBuilderProps) {
  const [items, setItems] = useState<PrescriptionItem[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedMedication, setSelectedMedication] = useState<string>('')
  const [dosage, setDosage] = useState('')
  const [frequency, setFrequency] = useState('')
  const [duration, setDuration] = useState('')
  const [route, setRoute] = useState<PrescriptionItem['route']>('Oral')
  const [instructions, setInstructions] = useState('')
  const [allergyOverrideDialog, setAllergyOverrideDialog] = useState<{
    open: boolean
    allergyName: string
    medicationName: string
  }>({ open: false, allergyName: '', medicationName: '' })
  const [interactionOverrideDialog, setInteractionOverrideDialog] = useState<{
    open: boolean
    interaction: any
    medications: string[]
  }>({ open: false, interaction: null, medications: [] })
  const [overriddenAllergies, setOverriddenAllergies] = useState<Set<string>>(new Set())
  const [overriddenInteractions, setOverriddenInteractions] = useState<Set<string>>(new Set())
  const { checkPermission } = usePermissions()

  const medications = getMedicationDatabase()
  const filteredMedications = medications.filter(med =>
    med.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    med.genericName.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const medicationNames = items.map(item => item.medicationName)
  const interactions = checkDrugInteractions(medicationNames)
  const criticalInteractions = interactions.filter(i => 
    (i.severity === 'Severe' || i.severity === 'High') && 
    !overriddenInteractions.has(`${i.withDrug}-${medicationNames.join('-')}`)
  )

  const handleAddMedication = () => {
    if (!selectedMedication || !dosage || !frequency || !duration) {
      toast.error('Please fill all required fields')
      return
    }

    const medication = findMedicationByName(selectedMedication)
    if (!medication) {
      toast.error('Medication not found')
      return
    }

    // Check for allergies - NON-BYPASSABLE without override
    const matchingAllergy = patientAllergies.find(allergy =>
      medication.name.toLowerCase().includes(allergy.toLowerCase()) ||
      medication.genericName.toLowerCase().includes(allergy.toLowerCase())
    )

    if (matchingAllergy && !overriddenAllergies.has(matchingAllergy)) {
      // Check if user has override permission
      if (!checkPermission('override:allergy:warning')) {
        toast.error(`Patient is allergic to ${matchingAllergy}. Override permission required.`)
        return
      }
      // Show override dialog
      setAllergyOverrideDialog({
        open: true,
        allergyName: matchingAllergy,
        medicationName: medication.name,
      })
      return
    }

    // Check for critical drug interactions before adding
    const newItems = [...items, {
      medicationId: medication.id,
      medicationName: medication.name,
      dosage,
      frequency,
      duration,
      route,
      instructions: instructions || undefined,
    }]
    const newMedicationNames = newItems.map(item => item.medicationName)
    const newInteractions = checkDrugInteractions(newMedicationNames)
    const newCriticalInteractions = newInteractions.filter(i => 
      (i.severity === 'Severe' || i.severity === 'High') &&
      !overriddenInteractions.has(`${i.withDrug}-${newMedicationNames.join('-')}`)
    )

    if (newCriticalInteractions.length > 0) {
      // Check if user has override permission
      if (!checkPermission('override:drug:interaction')) {
        toast.error('Critical drug interaction detected. Cannot add medication without override.')
        return
      }
      // Show override dialog for first critical interaction
      setInteractionOverrideDialog({
        open: true,
        interaction: newCriticalInteractions[0],
        medications: newMedicationNames,
      })
      return
    }

    // Add medication (no critical interactions)
    addMedicationToPrescription()
  }

  const addMedicationToPrescription = () => {
    if (!selectedMedication || !dosage || !frequency || !duration) {
      return
    }

    const medication = findMedicationByName(selectedMedication)
    if (!medication) {
      return
    }

    const newItem: PrescriptionItem = {
      medicationId: medication.id,
      medicationName: medication.name,
      dosage,
      frequency,
      duration,
      route,
      instructions: instructions || undefined,
    }

    const newItems = [...items, newItem]
    setItems(newItems)
    onPrescriptionChange(newItems)

    // Reset form
    setSelectedMedication('')
    setDosage('')
    setFrequency('')
    setDuration('')
    setInstructions('')
    setSearchQuery('')
    toast.success('Medication added')
  }

  const handleAllergyOverride = () => {
    setOverriddenAllergies(prev => new Set([...prev, allergyOverrideDialog.allergyName]))
    // Now add the medication
    addMedicationToPrescription()
  }

  const handleInteractionOverride = () => {
    const interactionKey = `${interactionOverrideDialog.interaction.withDrug}-${interactionOverrideDialog.medications.join('-')}`
    setOverriddenInteractions(prev => new Set([...prev, interactionKey]))
    // Now add the medication
    addMedicationToPrescription()
  }

  const handleRemoveMedication = (index: number) => {
    const newItems = items.filter((_, i) => i !== index)
    setItems(newItems)
    onPrescriptionChange(newItems)
  }

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Prescription Builder</CardTitle>
          <CardDescription>Add medications with dosage and instructions</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {criticalInteractions.length > 0 && (
            <div className="p-4 bg-red-50 dark:bg-red-950 border-2 border-red-500 rounded-lg">
              <p className="font-bold text-red-900 dark:text-red-100 mb-2">
                ⚠️ CRITICAL: Cannot save prescription with unresolved drug interactions
              </p>
              <p className="text-sm text-red-800 dark:text-red-200">
                Please override or remove medications causing critical interactions.
              </p>
            </div>
          )}
          <DrugInteractionWarning interactions={interactions} />

        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Search Medication</Label>
            <Input
              placeholder="Type medication name..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value)
                if (e.target.value) {
                  const firstMatch = filteredMedications[0]
                  if (firstMatch) setSelectedMedication(firstMatch.name)
                }
              }}
            />
            {searchQuery && filteredMedications.length > 0 && (
              <div className="border rounded-md max-h-40 overflow-y-auto">
                {filteredMedications.slice(0, 5).map((med) => (
                  <div
                    key={med.id}
                    className="p-2 hover:bg-accent cursor-pointer"
                    onClick={() => {
                      setSelectedMedication(med.name)
                      setSearchQuery(med.name)
                    }}
                  >
                    <div className="font-medium">{med.name}</div>
                    <div className="text-xs text-muted-foreground">{med.genericName}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Dosage *</Label>
              <Input
                placeholder="e.g., 500mg"
                value={dosage}
                onChange={(e) => setDosage(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Frequency *</Label>
              <Select value={frequency} onValueChange={setFrequency}>
                <SelectTrigger>
                  <SelectValue placeholder="Select frequency" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Once daily">Once daily</SelectItem>
                  <SelectItem value="Twice daily">Twice daily</SelectItem>
                  <SelectItem value="Three times daily">Three times daily</SelectItem>
                  <SelectItem value="Four times daily">Four times daily</SelectItem>
                  <SelectItem value="As needed">As needed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Duration *</Label>
              <Input
                placeholder="e.g., 5 days"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Route</Label>
              <Select value={route} onValueChange={(value) => setRoute(value as PrescriptionItem['route'])}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Oral">Oral</SelectItem>
                  <SelectItem value="IV">IV</SelectItem>
                  <SelectItem value="IM">IM</SelectItem>
                  <SelectItem value="Topical">Topical</SelectItem>
                  <SelectItem value="Inhalation">Inhalation</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Instructions</Label>
            <Input
              placeholder="e.g., Take after meals"
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
            />
          </div>

          <Button onClick={handleAddMedication} className="w-full">
            <Plus className="mr-2 h-4 w-4" />
            Add Medication
          </Button>
        </div>

        {items.length > 0 && (
          <div className="border-t pt-4">
            <h3 className="font-semibold mb-2">Current Prescription ({items.length})</h3>
            <div className="space-y-2">
              {items.map((item, index) => (
                <div key={index} className="flex items-start justify-between p-3 border rounded-lg">
                  <div className="flex-1">
                    <div className="font-medium">{item.medicationName}</div>
                    <div className="text-sm text-muted-foreground">
                      {item.dosage} • {item.frequency} • {item.duration} • {item.route}
                    </div>
                    {item.instructions && (
                      <div className="text-xs text-muted-foreground mt-1">{item.instructions}</div>
                    )}
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleRemoveMedication(index)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>

      {/* Allergy Override Dialog */}
      <AllergyOverrideDialog
        open={allergyOverrideDialog.open}
        onClose={() => setAllergyOverrideDialog({ open: false, allergyName: '', medicationName: '' })}
        onOverride={handleAllergyOverride}
        allergyName={allergyOverrideDialog.allergyName}
        medicationName={allergyOverrideDialog.medicationName}
      />

      {/* Drug Interaction Override Dialog */}
      {interactionOverrideDialog.interaction && (
        <DrugInteractionOverrideDialog
          open={interactionOverrideDialog.open}
          onClose={() => setInteractionOverrideDialog({ open: false, interaction: null, medications: [] })}
          onOverride={handleInteractionOverride}
          interaction={interactionOverrideDialog.interaction}
          medications={interactionOverrideDialog.medications}
        />
      )}
    </>
  )
}

