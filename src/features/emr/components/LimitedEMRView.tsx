import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Info } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { getAppointmentsByPatient } from '@/services/mock/appointmentData'
import { getPrescriptionsByPatient } from '@/services/mock/pharmacyService'
import { formatDate } from '@/lib/utils'
import { VitalSignsDisplay } from '@/components/medical/VitalSignsDisplay'

interface LimitedEMRViewProps {
  patientId: string
}

export function LimitedEMRView({ patientId }: LimitedEMRViewProps) {
  const { data: appointments = [] } = useQuery({
    queryKey: ['patient-appointments-limited', patientId],
    queryFn: () => getAppointmentsByPatient(patientId),
  })

  const { data: prescriptions = [] } = useQuery({
    queryKey: ['patient-prescriptions-limited', patientId],
    queryFn: () => getPrescriptionsByPatient(patientId),
  })

  const activePrescriptions = prescriptions.filter(p => 
    p.status === 'Dispensed' || p.status === 'Partially Dispensed'
  )

  return (
    <div className="space-y-6">
      <Alert>
        <Info className="h-4 w-4" />
        <AlertDescription>
          Limited EMR view for nursing staff. Shows current vitals, active medications, and care plan only.
        </AlertDescription>
      </Alert>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Current Vital Signs</CardTitle>
            <CardDescription>Latest recorded vitals</CardDescription>
          </CardHeader>
          <CardContent>
            <VitalSignsDisplay
              vitals={{
                temperature: 37.0,
                bloodPressure: { systolic: 120, diastolic: 80 },
                pulse: 72,
                respiratoryRate: 18,
                spO2: 98,
              }}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Active Medications</CardTitle>
            <CardDescription>Currently prescribed medications</CardDescription>
          </CardHeader>
          <CardContent>
            {activePrescriptions.length > 0 ? (
              <div className="space-y-2">
                {activePrescriptions.slice(0, 5).map((prescription) => (
                  <div key={prescription.id} className="p-3 border rounded-lg">
                    <div className="font-medium">
                      {prescription.items[0]?.medicationName || 'Prescription'}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {prescription.items[0]?.dosage} • {prescription.items[0]?.frequency}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No active medications</p>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Appointments</CardTitle>
          <CardDescription>Last 5 appointments</CardDescription>
        </CardHeader>
        <CardContent>
          {appointments.length > 0 ? (
            <div className="space-y-2">
              {appointments.slice(0, 5).map((apt) => (
                <div key={apt.id} className="p-3 border rounded-lg">
                  <div className="font-medium">{formatDate(apt.appointmentDate)}</div>
                  <div className="text-sm text-muted-foreground">
                    {apt.doctorName} • {apt.type} • {apt.status}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No appointments found</p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Care Plan</CardTitle>
          <CardDescription>Current care instructions</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm">
            <p className="text-muted-foreground">
              • Monitor vital signs every 4 hours
            </p>
            <p className="text-muted-foreground">
              • Administer medications as per schedule
            </p>
            <p className="text-muted-foreground">
              • Report any changes in patient condition
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

