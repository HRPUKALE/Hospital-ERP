import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useNavigate } from 'react-router-dom'
import { patientService } from '@/services/mock/patientService'
import { generateUHD, calculateAge } from '@/lib/utils'
import toast from 'react-hot-toast'
import { Patient } from '@/types/patient'

const step1Schema = z.object({
  fullName: z.string().min(1, 'Full name is required'),
  dateOfBirth: z.string().min(1, 'Date of birth is required'),
  gender: z.enum(['Male', 'Female', 'Other', 'Unknown']),
  bloodGroup: z.string().optional(),
  maritalStatus: z.string().optional(),
})

const step2Schema = z.object({
  mobile: z.string().min(10, 'Valid mobile number is required'),
  email: z.string().email().optional().or(z.literal('')),
  addressLine1: z.string().min(1, 'Address is required'),
  city: z.string().min(1, 'City is required'),
  state: z.string().min(1, 'State is required'),
  pincode: z.string().min(6, 'Valid pincode is required'),
  emergencyContactName: z.string().min(1, 'Emergency contact name is required'),
  emergencyContactMobile: z.string().min(10, 'Valid mobile number is required'),
  emergencyContactRelation: z.string().min(1, 'Relationship is required'),
})

type Step1Data = z.infer<typeof step1Schema>
type Step2Data = z.infer<typeof step2Schema>

export function RegistrationWizard() {
  const [step, setStep] = useState(1)
  const [formData, setFormData] = useState<Partial<Patient>>({})
  const navigate = useNavigate()

  const step1Form = useForm<Step1Data>({
    resolver: zodResolver(step1Schema),
  })

  const step2Form = useForm<Step2Data>({
    resolver: zodResolver(step2Schema),
  })

  const onStep1Submit = (data: Step1Data) => {
    const dob = new Date(data.dateOfBirth)
    const age = calculateAge(dob)
    setFormData({
      ...formData,
      personalDetails: {
        fullName: data.fullName,
        dateOfBirth: dob,
        age,
        gender: data.gender,
        bloodGroup: data.bloodGroup as any,
        maritalStatus: data.maritalStatus as any,
        nationality: 'Indian',
        languages: ['English', 'Hindi'],
      },
    })
    setStep(2)
  }

  const onStep2Submit = (data: Step2Data) => {
    setFormData({
      ...formData,
      contact: {
        mobile: data.mobile,
        email: data.email || undefined,
        address: {
          current: {
            line1: data.addressLine1,
            city: data.city,
            state: data.state,
            pincode: data.pincode,
            country: 'India',
          },
        },
        emergencyContacts: [
          {
            name: data.emergencyContactName,
            mobile: data.emergencyContactMobile,
            relationship: data.emergencyContactRelation as any,
          },
        ],
      },
    })
    setStep(3)
  }

  const handleFinalSubmit = async () => {
    try {
      const newPatient = await patientService.create({
        ...formData,
        uhd: generateUHD(),
        medical: {
          knownAllergies: [],
          currentMedications: [],
          chronicConditions: [],
          pastSurgeries: [],
          familyHistory: [],
        },
        lifestyle: {
          smoking: { status: 'Never' },
          alcohol: { status: 'Never' },
          diet: 'Vegetarian',
          physicalActivity: 'Light',
        },
        consents: {
          generalConsent: {
            signed: true,
            date: new Date(),
          },
          privacyConsent: {
            signed: true,
            date: new Date(),
          },
          financialConsent: {
            signed: true,
            date: new Date(),
          },
        },
      } as Patient)

      toast.success('Patient registered successfully')
      navigate(`/patients/${newPatient.id}`)
    } catch (error) {
      toast.error('Registration failed')
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Step {step} of 3</CardTitle>
        <CardDescription>Patient Registration Wizard</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {step === 1 && (
          <form onSubmit={step1Form.handleSubmit(onStep1Submit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="fullName">Full Name *</Label>
              <Input
                id="fullName"
                {...step1Form.register('fullName')}
                placeholder="Enter full name"
              />
              {step1Form.formState.errors.fullName && (
                <p className="text-sm text-destructive">{step1Form.formState.errors.fullName.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="dateOfBirth">Date of Birth *</Label>
              <Input
                id="dateOfBirth"
                type="date"
                {...step1Form.register('dateOfBirth')}
              />
              {step1Form.formState.errors.dateOfBirth && (
                <p className="text-sm text-destructive">{step1Form.formState.errors.dateOfBirth.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="gender">Gender *</Label>
              <Select
                value={step1Form.watch('gender')}
                onValueChange={(value) => step1Form.setValue('gender', value as any)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select gender" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Male">Male</SelectItem>
                  <SelectItem value="Female">Female</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                  <SelectItem value="Unknown">Unknown</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="bloodGroup">Blood Group</Label>
              <Select
                value={step1Form.watch('bloodGroup') || ''}
                onValueChange={(value) => step1Form.setValue('bloodGroup', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select blood group" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="A+">A+</SelectItem>
                  <SelectItem value="A-">A-</SelectItem>
                  <SelectItem value="B+">B+</SelectItem>
                  <SelectItem value="B-">B-</SelectItem>
                  <SelectItem value="O+">O+</SelectItem>
                  <SelectItem value="O-">O-</SelectItem>
                  <SelectItem value="AB+">AB+</SelectItem>
                  <SelectItem value="AB-">AB-</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex justify-between">
              <Button type="button" variant="outline" onClick={() => navigate('/patients')}>
                Cancel
              </Button>
              <Button type="submit">Next</Button>
            </div>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={step2Form.handleSubmit(onStep2Submit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="mobile">Mobile Number *</Label>
              <Input
                id="mobile"
                type="tel"
                {...step2Form.register('mobile')}
                placeholder="10-digit mobile number"
              />
              {step2Form.formState.errors.mobile && (
                <p className="text-sm text-destructive">{step2Form.formState.errors.mobile.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                {...step2Form.register('email')}
                placeholder="email@example.com"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="addressLine1">Address Line 1 *</Label>
              <Input
                id="addressLine1"
                {...step2Form.register('addressLine1')}
                placeholder="Street address"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="city">City *</Label>
                <Input id="city" {...step2Form.register('city')} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="state">State *</Label>
                <Input id="state" {...step2Form.register('state')} />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="pincode">Pincode *</Label>
              <Input
                id="pincode"
                {...step2Form.register('pincode')}
                placeholder="6-digit pincode"
              />
            </div>

            <div className="border-t pt-4">
              <h3 className="font-semibold mb-4">Emergency Contact</h3>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="emergencyContactName">Name *</Label>
                  <Input
                    id="emergencyContactName"
                    {...step2Form.register('emergencyContactName')}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="emergencyContactMobile">Mobile *</Label>
                  <Input
                    id="emergencyContactMobile"
                    type="tel"
                    {...step2Form.register('emergencyContactMobile')}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="emergencyContactRelation">Relationship *</Label>
                  <Select
                    value={step2Form.watch('emergencyContactRelation') || ''}
                    onValueChange={(value) => step2Form.setValue('emergencyContactRelation', value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select relationship" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Spouse">Spouse</SelectItem>
                      <SelectItem value="Parent">Parent</SelectItem>
                      <SelectItem value="Child">Child</SelectItem>
                      <SelectItem value="Sibling">Sibling</SelectItem>
                      <SelectItem value="Friend">Friend</SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            <div className="flex justify-between">
              <Button type="button" variant="outline" onClick={() => setStep(1)}>
                Back
              </Button>
              <Button type="submit">Next</Button>
            </div>
          </form>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <div className="p-4 bg-muted rounded-lg">
              <h3 className="font-semibold mb-2">Review Information</h3>
              <div className="space-y-2 text-sm">
                <p><strong>Name:</strong> {formData.personalDetails?.fullName}</p>
                <p><strong>DOB:</strong> {formData.personalDetails?.dateOfBirth?.toLocaleDateString()}</p>
                <p><strong>Gender:</strong> {formData.personalDetails?.gender}</p>
                <p><strong>Mobile:</strong> {formData.contact?.mobile}</p>
                <p><strong>Address:</strong> {formData.contact?.address.current.line1}, {formData.contact?.address.current.city}</p>
              </div>
            </div>

            <div className="flex justify-between">
              <Button variant="outline" onClick={() => setStep(2)}>
                Back
              </Button>
              <Button onClick={handleFinalSubmit}>Submit Registration</Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

