import { useState, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { VitalEntry } from '../components/VitalEntry'
import { VitalSignsHistory } from '../components/VitalSignsHistory'
import { MedicationAdministration } from '../components/MedicationAdministration'
import { usePatientStore } from '@/store/patientStore'
import { Activity, Pill } from 'lucide-react'
import { getMockBeds } from '@/services/mock/wardService'

export function NurseTasksPage() {
  const location = useLocation()
  const { setCurrentPatient, currentPatient } = usePatientStore() // Assuming setCurrentPatient exists, otherwise we mock it or fetch it
  const [activeTab, setActiveTab] = useState('vitals')

  // Auto-select patient logic
  useEffect(() => {
    // 1. Check if patient ID passed via navigation state
    const statePatientId = location.state?.defaultPatientId
    const stateTab = location.state?.tab

    if (stateTab) setActiveTab(stateTab)

    if (statePatientId) {
      // PREVENT INFINITE LOOP: Only set if different
      if (currentPatient?.id !== statePatientId) {
        // Build a minimal patient object for the store if full fetch isn't available
        // In real app, we would fetchById(statePatientId)
        // Here, we grab from mock beds to be safe
        const beds = getMockBeds()
        const bed = beds.find(b => b.patientId === statePatientId)
        if (bed) {
          setCurrentPatient({
            id: bed.patientId!,
            personalDetails: { fullName: bed.patientName!, dateOfBirth: new Date(), gender: 'Male', contactNumber: '', email: '', address: '', emergencyContact: { name: '', relationship: '', contactNumber: '' } },
            uhd: 'UHD-' + bed.patientId,
            // minimal mock data to satisfy type
          } as any)
        }
      }
    } else if (!currentPatient) {
      // 2. Default to first "My Patient" if none selected
      const beds = getMockBeds()
      // Filter for "nurse-1" / occupied (Same logic as Dashboard)
      const myFirstPatientBed = beds.filter(b => b.status === 'occupied')[0]

      if (myFirstPatientBed) {
        setCurrentPatient({
          id: myFirstPatientBed.patientId!,
          personalDetails: { fullName: myFirstPatientBed.patientName!, dateOfBirth: new Date(), gender: 'Male', contactNumber: '', email: '', address: '', emergencyContact: { name: '', relationship: '', contactNumber: '' } },
          uhd: 'UHD-' + myFirstPatientBed.patientId,
        } as any)
      }
    }
  }, [location.state, currentPatient, setCurrentPatient])

  const handleSaveVitals = (data: any) => {
    // In real app, this would trigger a refetch of the history
    console.log('Saved vitals:', data)
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold">Nurse Tasks</h1>
        <p className="text-sm sm:text-base text-muted-foreground">Patient care tasks and documentation</p>
        {currentPatient && (
          <div className="mt-2 text-sm font-medium text-teal-600 bg-teal-50 inline-block px-3 py-1 rounded-full border border-teal-100">
            Active Patient: {currentPatient.personalDetails.fullName}
          </div>
        )}
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList>
          <TabsTrigger value="vitals">
            <Activity className="mr-2 h-4 w-4" />
            Vital Signs
          </TabsTrigger>
          <TabsTrigger value="medications">
            <Pill className="mr-2 h-4 w-4" />
            Medications
          </TabsTrigger>
        </TabsList>

        <TabsContent value="vitals">
          {currentPatient ? (
            <div className="space-y-6">
              <VitalEntry
                patientId={currentPatient.id}
                patientName={currentPatient.personalDetails.fullName}
                onSave={handleSaveVitals}
              />
              <VitalSignsHistory patientId={currentPatient.id} />
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              No active patients assigned.
            </div>
          )}
        </TabsContent>

        <TabsContent value="medications">
          {currentPatient ? (
            <MedicationAdministration
              patientId={currentPatient.id}
              patientName={currentPatient.personalDetails.fullName}
            />
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              No active patients assigned.
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}

