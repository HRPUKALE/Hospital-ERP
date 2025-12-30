import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Patient } from '@/types/patient'
import { formatDate } from '@/lib/utils'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Info } from 'lucide-react'

interface DemographicsOnlyViewProps {
  patient: Patient
}

export function DemographicsOnlyView({ patient }: DemographicsOnlyViewProps) {
  return (
    <div className="space-y-6">
      <Alert>
        <Info className="h-4 w-4" />
        <AlertDescription>
          Medical records are not accessible to reception staff. Please contact the medical team for clinical information.
        </AlertDescription>
      </Alert>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Personal Information</CardTitle>
            <CardDescription>Basic demographics</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">UHD:</span>
              <span className="font-medium">{patient.uhd}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Full Name:</span>
              <span className="font-medium">{patient.personalDetails.fullName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Date of Birth:</span>
              <span className="font-medium">{formatDate(patient.personalDetails.dateOfBirth)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Age:</span>
              <span className="font-medium">{patient.personalDetails.age} years</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Gender:</span>
              <span className="font-medium">{patient.personalDetails.gender}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Blood Group:</span>
              <span className="font-medium">{patient.personalDetails.bloodGroup || 'Not specified'}</span>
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
            <CardDescription>Patient contact details</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Mobile:</span>
              <span className="font-medium">{patient.contact?.mobile || 'N/A'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Alternate Mobile:</span>
              <span className="font-medium">{patient.contact?.alternateMobile || 'N/A'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Email:</span>
              <span className="font-medium">{patient.contact?.email || 'N/A'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Current Address:</span>
              <span className="font-medium text-right max-w-[200px]">
                {patient.contact?.address?.current?.line1 || 'N/A'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">City:</span>
              <span className="font-medium">{patient.contact?.address?.current?.city || 'N/A'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">State:</span>
              <span className="font-medium">{patient.contact?.address?.current?.state || 'N/A'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Pincode:</span>
              <span className="font-medium">{patient.contact?.address?.current?.pincode || 'N/A'}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {patient.insurance && (
        <Card>
          <CardHeader>
            <CardTitle>Insurance Details</CardTitle>
            <CardDescription>Patient's insurance coverage</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Provider:</span>
              <span className="font-medium">{patient.insurance.primaryInsurance?.provider || 'N/A'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Policy Number:</span>
              <span className="font-medium">{patient.insurance.primaryInsurance?.policyNumber || 'N/A'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Coverage Type:</span>
              <span className="font-medium">{patient.insurance.primaryInsurance?.coverageType || 'N/A'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Valid Until:</span>
              <span className="font-medium">
                {patient.insurance.primaryInsurance?.validity?.to 
                  ? formatDate(patient.insurance.primaryInsurance.validity.to) 
                  : 'N/A'}
              </span>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Emergency Contacts</CardTitle>
          <CardDescription>Emergency contact information</CardDescription>
        </CardHeader>
        <CardContent>
          {patient.contact?.emergencyContacts && patient.contact.emergencyContacts.length > 0 ? (
            <div className="space-y-2">
              {patient.contact.emergencyContacts.map((contact, idx) => (
                <div key={idx} className="p-3 border rounded-lg">
                  <div className="font-medium">{contact.name}</div>
                  <div className="text-sm text-muted-foreground">
                    {contact.relationship} • {contact.mobile}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No emergency contacts recorded</p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

