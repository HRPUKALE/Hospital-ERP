import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Patient } from '@/types/patient'
import { VitalSignsDisplay } from '@/components/medical/VitalSignsDisplay'
import { AllergyList } from '@/components/medical/AllergyBadge'
import { formatDate } from '@/lib/utils'
import { Stethoscope, FileText, DollarSign, Calendar } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { usePermissions } from '@/hooks/usePermissions'

interface PatientOverviewProps {
  patient: Patient
}

export function PatientOverview({ patient }: PatientOverviewProps) {
  const navigate = useNavigate()
  const { role } = usePermissions()

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Patient Summary Cards */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Demographics</CardTitle>
            <CardDescription>Personal information</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Age:</span>
              <span className="font-medium">{patient.personalDetails.age} years</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Gender:</span>
              <span className="font-medium">{patient.personalDetails.gender}</span>
            </div>
            {patient.isMLC && (
              <div className="flex justify-between items-center bg-red-50 dark:bg-red-900/20 p-2 rounded text-red-700 dark:text-red-400 font-bold border border-red-200">
                <span>Medico-Legal Case</span>
                <span>{patient.mlcNumber}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-muted-foreground">ABHA Number:</span>
              <span className="font-medium">{patient.abhaNumber || 'Not Linked'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Guardian:</span>
              <span className="font-medium">
                {patient.guardianName ? `${patient.guardianName} (${patient.guardianRelationship})` : 'Not specified'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Category:</span>
              <span className="font-medium">{patient.caste || 'General'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Economic Status:</span>
              <span className="font-medium">{patient.economicStatus || 'APL'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Blood Group:</span>
              <span className="font-medium">{patient.personalDetails.bloodGroup || 'Not specified'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Date of Birth:</span>
              <span className="font-medium">{formatDate(patient.personalDetails.dateOfBirth)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Marital Status:</span>
              <span className="font-medium">{patient.personalDetails.maritalStatus || 'Not specified'}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Contact Information</CardTitle>
            <CardDescription>Communication details</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Mobile:</span>
              <span className="font-medium">{patient.contact.mobile}</span>
            </div>
            {patient.contact.alternateMobile && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Alternate Mobile:</span>
                <span className="font-medium">{patient.contact.alternateMobile}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-muted-foreground">Email:</span>
              <span className="font-medium">{patient.contact.email || 'Not provided'}</span>
            </div>
            <div className="flex flex-col">
              <span className="text-muted-foreground mb-1">Address:</span>
              <span className="text-sm">
                {patient.contact.address.current.line1}, {patient.contact.address.current.city}, {patient.contact.address.current.state} - {patient.contact.address.current.pincode}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Medical Summary</CardTitle>
            <CardDescription>Health information</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="text-sm font-medium mb-2">Known Allergies</div>
              <AllergyList allergies={patient.medical.knownAllergies} />
            </div>
            <div>
              <div className="text-sm font-medium mb-2">Chronic Conditions</div>
              {patient.medical.chronicConditions.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {patient.medical.chronicConditions.map((condition, idx) => (
                    <Badge key={idx} variant="outline">{condition}</Badge>
                  ))}
                </div>
              ) : (
                <span className="text-sm text-muted-foreground">None</span>
              )}
            </div>
            <div>
              <div className="text-sm font-medium mb-2">Current Medications</div>
              <span className="text-sm text-muted-foreground">
                {patient.medical.currentMedications.length} active medication(s)
              </span>
            </div>
            <div>
              <div className="text-sm font-medium mb-2">Past Surgeries</div>
              <span className="text-sm text-muted-foreground">
                {patient.medical.pastSurgeries.length} recorded
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Insurance Information</CardTitle>
            <CardDescription>Coverage details</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {patient.insurance?.primaryInsurance ? (
              <>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Provider:</span>
                  <span className="font-medium">{patient.insurance.primaryInsurance.provider}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Policy Number:</span>
                  <span className="font-medium">{patient.insurance.primaryInsurance.policyNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Coverage Type:</span>
                  <span className="font-medium">{patient.insurance.primaryInsurance.coverageType}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Sum Insured:</span>
                  <span className="font-medium">₹{patient.insurance?.primaryInsurance?.sumInsured.toLocaleString()}</span>
                </div>
              </>
            ) : (
              <span className="text-sm text-muted-foreground">No insurance information</span>
            )}
            {patient.insurance?.governmentScheme && (
              <div className="mt-3 pt-3 border-t">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Government Scheme:</span>
                  <span className="font-medium">{patient.insurance.governmentScheme.schemeName}</span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Emergency Contacts */}
      {patient.contact.emergencyContacts && patient.contact.emergencyContacts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Emergency Contacts</CardTitle>
            <CardDescription>Emergency contact information</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-3">
              {patient.contact.emergencyContacts.map((contact, idx) => (
                <div key={idx} className="p-3 border rounded-lg">
                  <div className="font-medium">{contact.name}</div>
                  <div className="text-sm text-muted-foreground">{contact.relationship}</div>
                  <div className="text-sm">{contact.mobile}</div>
                  {contact.canMakeMedicalDecisions && (
                    <Badge variant="outline" className="mt-2">Can make medical decisions</Badge>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recent Vital Signs */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Vital Signs</CardTitle>
          <CardDescription>Latest recorded vitals</CardDescription>
        </CardHeader>
        <CardContent>
          <VitalSignsDisplay
            vitals={{
              temperature: 37.2,
              bloodPressure: { systolic: 120, diastolic: 80 },
              pulse: 72,
              respiratoryRate: 18,
              spO2: 98,
            }}
          />
        </CardContent>
      </Card>
    </div>
  )
}
