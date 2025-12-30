import { useState } from 'react'
import { PrescriptionItem } from '@/types/medical'
import { checkDrugInteractions, findMedicationByName } from '@/services/mock/medicationData'
import { DrugInteraction } from '@/services/mock/medicationData'
import toast from 'react-hot-toast'

export function usePrescription(patientAllergies: string[] = []) {
  const [items, setItems] = useState<PrescriptionItem[]>([])
  const [interactions, setInteractions] = useState<DrugInteraction[]>([])

  const addMedication = (medicationName: string, dosage: string, frequency: string, duration: string, route: PrescriptionItem['route'] = 'Oral', instructions?: string) => {
    const medication = findMedicationByName(medicationName)
    if (!medication) {
      toast.error('Medication not found')
      return false
    }

    // Check for allergies
    const hasAllergy = patientAllergies.some(allergy =>
      medication.name.toLowerCase().includes(allergy.toLowerCase()) ||
      medication.genericName.toLowerCase().includes(allergy.toLowerCase())
    )

    if (hasAllergy) {
      toast.error(`Patient is allergic to ${medication.name}`)
      return false
    }

    const newItem: PrescriptionItem = {
      medicationId: medication.id,
      medicationName: medication.name,
      dosage,
      frequency,
      duration,
      route,
      instructions,
    }

    const newItems = [...items, newItem]
    setItems(newItems)

    // Check for interactions
    const medicationNames = newItems.map(item => item.medicationName)
    const newInteractions = checkDrugInteractions(medicationNames)
    setInteractions(newInteractions)

    // Warn about critical interactions
    const criticalInteractions = newInteractions.filter(i => i.severity === 'Severe' || i.severity === 'High')
    if (criticalInteractions.length > 0) {
      toast.error('Critical drug interaction detected!', { duration: 5000 })
    }

    return true
  }

  const removeMedication = (index: number) => {
    const newItems = items.filter((_, i) => i !== index)
    setItems(newItems)

    // Recheck interactions
    const medicationNames = newItems.map(item => item.medicationName)
    const newInteractions = checkDrugInteractions(medicationNames)
    setInteractions(newInteractions)
  }

  const clearPrescription = () => {
    setItems([])
    setInteractions([])
  }

  return {
    items,
    interactions,
    addMedication,
    removeMedication,
    clearPrescription,
    hasCriticalInteractions: interactions.some(i => i.severity === 'Severe' || i.severity === 'High'),
  }
}

