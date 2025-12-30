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
import { Checkbox } from '@/components/ui/checkbox'
import { useNavigate } from 'react-router-dom'
import { patientService } from '@/services/mock/patientService'
import { generateUHD, calculateAge } from '@/lib/utils'
import toast from 'react-hot-toast'
import { Patient } from '@/types/patient'
import { CheckCircle, ChevronRight, ChevronLeft } from 'lucide-react'

// Step 1: Personal Information
const step1Schema = z.object({
  fullName: z.string().min(1, 'Full name is required'),
  dateOfBirth: z.string().min(1, 'Date of birth is required'),
  gender: z.enum(['Male', 'Female', 'Other', 'Unknown']),
  bloodGroup: z.string().optional(),
  maritalStatus: z.string().optional(),
  nationality: z.string().optional(),

  // Indian Specific Fields
  abhaNumber: z.string().length(14, 'ABHA Number must be 14 digits').optional().or(z.literal('')),
  abhaAddress: z.string().optional(),
  caste: z.enum(['General', 'OBC', 'SC', 'ST', 'Other']).optional(),
  economicStatus: z.enum(['APL', 'BPL']).optional(),
  rationCardNumber: z.string().optional(),
  guardianName: z.string().optional(),
  guardianRelationship: z.enum(['Father', 'Mother', 'Spouse', 'Son', 'Daughter', 'Other']).optional(),
})

// Step 2: Contact & Address
const step2Schema = z.object({
  mobile: z.string().min(10, 'Valid mobile number is required'),
  alternateMobile: z.string().optional(),
  email: z.string().email().optional().or(z.literal('')),
  addressLine1: z.string().min(1, 'Address is required'),
  addressLine2: z.string().optional(),
  city: z.string().min(1, 'City is required'),
  state: z.string().min(1, 'State is required'),
  pincode: z.string().min(6, 'Valid pincode is required'),
  country: z.string().default('India'),
})

// Step 3: Emergency Contacts
const step3Schema = z.object({
  emergencyContactName: z.string().min(1, 'Emergency contact name is required'),
  emergencyContactMobile: z.string().min(10, 'Valid mobile number is required'),
  emergencyContactRelation: z.string().min(1, 'Relationship is required'),
  emergencyContactEmail: z.string().email().optional().or(z.literal('')),
  canMakeMedicalDecisions: z.boolean().default(false),
})

// Step 4: Medical History
const step4Schema = z.object({
  knownAllergies: z.string().optional(),
  chronicConditions: z.string().optional(),
  currentMedications: z.string().optional(),
  pastSurgeries: z.string().optional(),
  familyHistory: z.string().optional(),
})

// Step 5: Insurance
const step5Schema = z.object({
  hasInsurance: z.boolean().default(false),
  insuranceProvider: z.string().optional(),
  policyNumber: z.string().optional(),
  policyHolder: z.string().optional(),
  coverageType: z.enum(['Cashless', 'Reimbursement']).optional(),
  sumInsured: z.string().optional(),
  hasGovernmentScheme: z.boolean().default(false),
  governmentScheme: z.enum(['Ayushman Bharat', 'ESIC', 'CGHS', 'ECHS']).optional(),
  beneficiaryId: z.string().optional(),
})

// Step 6: Consents & Review
const step6Schema = z.object({
  generalConsent: z.boolean().refine(val => val === true, 'General consent is required'),
  privacyConsent: z.boolean().refine(val => val === true, 'Privacy consent is required'),
  financialConsent: z.boolean().refine(val => val === true, 'Financial consent is required'),
  photoConsent: z.boolean().default(false),
})

type Step1Data = z.infer<typeof step1Schema>
type Step2Data = z.infer<typeof step2Schema>
type Step3Data = z.infer<typeof step3Schema>
type Step4Data = z.infer<typeof step4Schema>
type Step5Data = z.infer<typeof step5Schema>
type Step6Data = z.infer<typeof step6Schema>

export function CompleteRegistrationWizard() {
  const [step, setStep] = useState(1)
  const [formData, setFormData] = useState<Partial<Patient>>({})
  const navigate = useNavigate()

  const step1Form = useForm<Step1Data>({ resolver: zodResolver(step1Schema) })
  const step2Form = useForm<Step2Data>({ resolver: zodResolver(step2Schema) })
  const step3Form = useForm<Step3Data>({ resolver: zodResolver(step3Schema) })
  const step4Form = useForm<Step4Data>({ resolver: zodResolver(step4Schema) })
  const step5Form = useForm<Step5Data>({ resolver: zodResolver(step5Schema) })
  const step6Form = useForm<Step6Data>({ resolver: zodResolver(step6Schema) })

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
        nationality: data.nationality || 'Indian',
        languages: ['English', 'Hindi'],
      },
      // Indian Fields (Root Level)
      abhaNumber: data.abhaNumber || undefined,
      abhaAddress: data.abhaAddress || undefined,
      caste: data.caste,
      economicStatus: data.economicStatus,
      rationCardNumber: data.rationCardNumber || undefined,
      guardianName: data.guardianName || undefined,
      guardianRelationship: data.guardianRelationship,
    })
    setStep(2)
  }

  const onStep2Submit = (data: Step2Data) => {
    setFormData({
      ...formData,
      contact: {
        mobile: data.mobile,
        alternateMobile: data.alternateMobile || undefined,
        email: data.email || undefined,
        address: {
          current: {
            line1: data.addressLine1,
            line2: data.addressLine2,
            city: data.city,
            state: data.state,
            pincode: data.pincode,
            country: data.country,
          },
        },
        emergencyContacts: [],
      },
    })
    setStep(3)
  }

  const onStep3Submit = (data: Step3Data) => {
    setFormData({
      ...formData,
      contact: {
        ...formData.contact!,
        emergencyContacts: [
          {
            name: data.emergencyContactName,
            mobile: data.emergencyContactMobile,
            relationship: data.emergencyContactRelation as any,
            email: data.emergencyContactEmail || undefined,
            canMakeMedicalDecisions: data.canMakeMedicalDecisions,
          },
        ],
      },
    })
    setStep(4)
  }

  const onStep4Submit = (data: Step4Data) => {
    const allergies = data.knownAllergies
      ? data.knownAllergies.split(',').map(a => ({
        type: 'drug' as const,
        name: a.trim(),
        severity: 'Moderate' as const,
      }))
      : []

    const conditions = data.chronicConditions
      ? data.chronicConditions.split(',').map(c => c.trim())
      : []

    const medications = data.currentMedications
      ? data.currentMedications.split(',').map(m => ({
        name: m.trim(),
        dosage: '',
        frequency: '',
        startDate: new Date(),
      }))
      : []

    const surgeries = data.pastSurgeries
      ? data.pastSurgeries.split(',').map(s => ({
        procedure: s.trim(),
        date: new Date(),
        hospital: '',
      }))
      : []

    const familyHistory = data.familyHistory
      ? data.familyHistory.split(',').map(f => ({
        condition: f.trim(),
        relation: 'Parent' as const,
      }))
      : []

    setFormData({
      ...formData,
      medical: {
        knownAllergies: allergies,
        currentMedications: medications,
        chronicConditions: conditions,
        pastSurgeries: surgeries,
        familyHistory,
      },
    })
    setStep(5)
  }

  const onStep5Submit = (data: Step5Data) => {
    const insurance: Patient['insurance'] = data.hasInsurance
      ? {
        primaryInsurance: {
          provider: data.insuranceProvider || '',
          policyNumber: data.policyNumber || '',
          policyHolder: data.policyHolder || '',
          relationship: 'Self' as const,
          coverageType: data.coverageType || 'Cashless',
          sumInsured: data.sumInsured ? parseInt(data.sumInsured) : 0,
          validity: {
            from: new Date(),
            to: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
          },
          tpa: '',
        },
        governmentScheme: data.hasGovernmentScheme && data.governmentScheme
          ? {
            schemeName: data.governmentScheme,
            beneficiaryId: data.beneficiaryId || '',
            verificationStatus: 'Pending' as const,
          }
          : undefined,
      }
      : undefined

    setFormData({
      ...formData,
      insurance,
    })
    setStep(6)
  }

  const handleFinalSubmit = async (data: Step6Data) => {
    try {
      const newPatient: Patient = {
        id: `PAT-${Date.now()}`,
        uhd: generateUHD(),
        personalDetails: formData.personalDetails!,
        identification: {
          type: 'Aadhar',
          number: '',
        },
        contact: formData.contact!,
        medical: formData.medical || {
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
          physicalActivity: 'Moderate',
        },
        insurance: formData.insurance,
        consents: {
          generalConsent: {
            signed: data.generalConsent,
            signature: data.generalConsent ? crypto.randomUUID() : undefined,
            date: new Date(),
          },
          privacyConsent: {
            signed: data.privacyConsent,
            signature: data.privacyConsent ? crypto.randomUUID() : undefined,
            date: new Date(),
          },
          financialConsent: {
            signed: data.financialConsent,
            signature: data.financialConsent ? crypto.randomUUID() : undefined,
            date: new Date(),
          },
          photoConsent: data.photoConsent
            ? {
              signed: true,
              signature: crypto.randomUUID(),
              date: new Date(),
            }
            : undefined,
        },
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      await patientService.create(newPatient)
      toast.success('Patient registered successfully!')
      navigate(`/patients/${newPatient.id}`)
    } catch (error) {
      toast.error('Registration failed. Please try again.')
      console.error(error)
    }
  }

  const steps = [
    { number: 1, title: 'Personal Information' },
    { number: 2, title: 'Contact & Address' },
    { number: 3, title: 'Emergency Contacts' },
    { number: 4, title: 'Medical History' },
    { number: 5, title: 'Insurance' },
    { number: 6, title: 'Consents & Review' },
  ]

  return (
    <div className="space-y-6">
      {/* Progress Indicator */}
      <div className="flex items-center justify-between">
        {steps.map((s, idx) => (
          <div key={s.number} className="flex items-center flex-1">
            <div className="flex flex-col items-center flex-1">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center border-2 ${step > s.number
                  ? 'bg-green-500 border-green-500 text-white'
                  : step === s.number
                    ? 'bg-primary border-primary text-primary-foreground'
                    : 'bg-muted border-muted-foreground text-muted-foreground'
                  }`}
              >
                {step > s.number ? (
                  <CheckCircle className="h-5 w-5" />
                ) : (
                  <span>{s.number}</span>
                )}
              </div>
              <span className="text-xs mt-1 text-center hidden md:block">{s.title}</span>
            </div>
            {idx < steps.length - 1 && (
              <div
                className={`h-1 flex-1 mx-2 ${step > s.number ? 'bg-green-500' : 'bg-muted'
                  }`}
              />
            )}
          </div>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Step {step}: {steps[step - 1].title}</CardTitle>
          <CardDescription>Patient Registration Wizard</CardDescription>
        </CardHeader>
        <CardContent>
          {/* Step 1: Personal Information */}
          {step === 1 && (
            <form onSubmit={step1Form.handleSubmit(onStep1Submit)} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="fullName">Full Name *</Label>
                  <Input id="fullName" {...step1Form.register('fullName')} />
                  {step1Form.formState.errors.fullName && (
                    <p className="text-sm text-destructive">{step1Form.formState.errors.fullName.message}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="dateOfBirth">Date of Birth *</Label>
                  <Input id="dateOfBirth" type="date" {...step1Form.register('dateOfBirth')} />
                  {step1Form.formState.errors.dateOfBirth && (
                    <p className="text-sm text-destructive">{step1Form.formState.errors.dateOfBirth.message}</p>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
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
                <div className="space-y-2">
                  <Label htmlFor="maritalStatus">Marital Status</Label>
                  <Select
                    value={step1Form.watch('maritalStatus') || ''}
                    onValueChange={(value) => step1Form.setValue('maritalStatus', value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Single">Single</SelectItem>
                      <SelectItem value="Married">Married</SelectItem>
                      <SelectItem value="Divorced">Divorced</SelectItem>
                      <SelectItem value="Widowed">Widowed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Indian Specific Fields Section */}
              <div className="border-t pt-4">
                <h3 className="font-semibold mb-4 text-sm uppercase text-muted-foreground">Identity & Socio-Economic Details</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="abhaNumber">ABHA Number (14 digits)</Label>
                    <Input id="abhaNumber" {...step1Form.register('abhaNumber')} placeholder="e.g. 12341234123412" />
                    {step1Form.formState.errors.abhaNumber && (
                      <p className="text-sm text-destructive">{step1Form.formState.errors.abhaNumber.message}</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="abhaAddress">ABHA Address</Label>
                    <Input id="abhaAddress" {...step1Form.register('abhaAddress')} placeholder="name@abdm" />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4 mt-4">
                  <div className="space-y-2">
                    <Label htmlFor="guardianName">Guardian Name</Label>
                    <Input id="guardianName" {...step1Form.register('guardianName')} placeholder="Father/Husband Name" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="guardianRelationship">Relationship</Label>
                    <Select
                      value={step1Form.watch('guardianRelationship') || ''}
                      onValueChange={(value) => step1Form.setValue('guardianRelationship', value as any)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Father">Father</SelectItem>
                        <SelectItem value="Mother">Mother</SelectItem>
                        <SelectItem value="Spouse">Spouse</SelectItem>
                        <SelectItem value="Son">Son</SelectItem>
                        <SelectItem value="Daughter">Daughter</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="caste">Category</Label>
                    <Select
                      value={step1Form.watch('caste') || ''}
                      onValueChange={(value) => step1Form.setValue('caste', value as any)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="General">General</SelectItem>
                        <SelectItem value="OBC">OBC</SelectItem>
                        <SelectItem value="SC">SC</SelectItem>
                        <SelectItem value="ST">ST</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mt-4">
                  <div className="space-y-2">
                    <Label htmlFor="economicStatus">Economic Status</Label>
                    <Select
                      value={step1Form.watch('economicStatus') || ''}
                      onValueChange={(value) => step1Form.setValue('economicStatus', value as any)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="APL">APL (Above Poverty Line)</SelectItem>
                        <SelectItem value="BPL">BPL (Below Poverty Line)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="rationCardNumber">Ration Card No. (If BPL)</Label>
                    <Input id="rationCardNumber" {...step1Form.register('rationCardNumber')} />
                  </div>
                </div>
              </div>

              <div className="flex justify-end">
                <Button type="submit">
                  Next <ChevronRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </form>
          )}

          {/* Step 2: Contact & Address */}
          {step === 2 && (
            <form onSubmit={step2Form.handleSubmit(onStep2Submit)} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="mobile">Mobile *</Label>
                  <Input id="mobile" {...step2Form.register('mobile')} />
                  {step2Form.formState.errors.mobile && (
                    <p className="text-sm text-destructive">{step2Form.formState.errors.mobile.message}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="alternateMobile">Alternate Mobile</Label>
                  <Input id="alternateMobile" {...step2Form.register('alternateMobile')} />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" {...step2Form.register('email')} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="addressLine1">Address Line 1 *</Label>
                <Input id="addressLine1" {...step2Form.register('addressLine1')} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="addressLine2">Address Line 2</Label>
                <Input id="addressLine2" {...step2Form.register('addressLine2')} />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="city">City *</Label>
                  <Input id="city" {...step2Form.register('city')} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="state">State *</Label>
                  <Input id="state" {...step2Form.register('state')} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="pincode">Pincode *</Label>
                  <Input id="pincode" {...step2Form.register('pincode')} />
                </div>
              </div>
              <div className="flex justify-between">
                <Button type="button" variant="outline" onClick={() => setStep(1)}>
                  <ChevronLeft className="mr-2 h-4 w-4" /> Previous
                </Button>
                <Button type="submit">
                  Next <ChevronRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </form>
          )}

          {/* Step 3: Emergency Contacts */}
          {step === 3 && (
            <form onSubmit={step3Form.handleSubmit(onStep3Submit)} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="emergencyContactName">Emergency Contact Name *</Label>
                  <Input id="emergencyContactName" {...step3Form.register('emergencyContactName')} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="emergencyContactMobile">Emergency Contact Mobile *</Label>
                  <Input id="emergencyContactMobile" {...step3Form.register('emergencyContactMobile')} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="emergencyContactRelation">Relationship *</Label>
                  <Select
                    value={step3Form.watch('emergencyContactRelation')}
                    onValueChange={(value) => step3Form.setValue('emergencyContactRelation', value)}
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
                <div className="space-y-2">
                  <Label htmlFor="emergencyContactEmail">Emergency Contact Email</Label>
                  <Input id="emergencyContactEmail" type="email" {...step3Form.register('emergencyContactEmail')} />
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="canMakeMedicalDecisions"
                  checked={step3Form.watch('canMakeMedicalDecisions')}
                  onCheckedChange={(checked) => step3Form.setValue('canMakeMedicalDecisions', checked === true)}
                />
                <Label htmlFor="canMakeMedicalDecisions" className="cursor-pointer">
                  Can make medical decisions
                </Label>
              </div>
              <div className="flex justify-between">
                <Button type="button" variant="outline" onClick={() => setStep(2)}>
                  <ChevronLeft className="mr-2 h-4 w-4" /> Previous
                </Button>
                <Button type="submit">
                  Next <ChevronRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </form>
          )}

          {/* Step 4: Medical History */}
          {step === 4 && (
            <form onSubmit={step4Form.handleSubmit(onStep4Submit)} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="knownAllergies">Known Allergies (comma-separated)</Label>
                <Textarea id="knownAllergies" {...step4Form.register('knownAllergies')} rows={2} />
                <p className="text-xs text-muted-foreground">e.g., Penicillin, Peanuts, Pollen</p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="chronicConditions">Chronic Conditions (comma-separated)</Label>
                <Textarea id="chronicConditions" {...step4Form.register('chronicConditions')} rows={2} />
                <p className="text-xs text-muted-foreground">e.g., Diabetes, Hypertension, Asthma</p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="currentMedications">Current Medications (comma-separated)</Label>
                <Textarea id="currentMedications" {...step4Form.register('currentMedications')} rows={2} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="pastSurgeries">Past Surgeries (comma-separated)</Label>
                <Textarea id="pastSurgeries" {...step4Form.register('pastSurgeries')} rows={2} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="familyHistory">Family History (comma-separated)</Label>
                <Textarea id="familyHistory" {...step4Form.register('familyHistory')} rows={2} />
              </div>
              <div className="flex justify-between">
                <Button type="button" variant="outline" onClick={() => setStep(3)}>
                  <ChevronLeft className="mr-2 h-4 w-4" /> Previous
                </Button>
                <Button type="submit">
                  Next <ChevronRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </form>
          )}

          {/* Step 5: Insurance */}
          {step === 5 && (
            <form onSubmit={step5Form.handleSubmit(onStep5Submit)} className="space-y-4">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="hasInsurance"
                  checked={step5Form.watch('hasInsurance')}
                  onCheckedChange={(checked) => step5Form.setValue('hasInsurance', checked === true)}
                />
                <Label htmlFor="hasInsurance" className="cursor-pointer">
                  Has Insurance
                </Label>
              </div>

              {step5Form.watch('hasInsurance') && (
                <div className="space-y-4 pl-6 border-l-2">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="insuranceProvider">Insurance Provider</Label>
                      <Input id="insuranceProvider" {...step5Form.register('insuranceProvider')} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="policyNumber">Policy Number</Label>
                      <Input id="policyNumber" {...step5Form.register('policyNumber')} />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="policyHolder">Policy Holder</Label>
                      <Input id="policyHolder" {...step5Form.register('policyHolder')} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="coverageType">Coverage Type</Label>
                      <Select
                        value={step5Form.watch('coverageType') || ''}
                        onValueChange={(value) => step5Form.setValue('coverageType', value as any)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Cashless">Cashless</SelectItem>
                          <SelectItem value="Reimbursement">Reimbursement</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="sumInsured">Sum Insured (₹)</Label>
                    <Input id="sumInsured" type="number" {...step5Form.register('sumInsured')} />
                  </div>
                </div>
              )}

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="hasGovernmentScheme"
                  checked={step5Form.watch('hasGovernmentScheme')}
                  onCheckedChange={(checked) => step5Form.setValue('hasGovernmentScheme', checked === true)}
                />
                <Label htmlFor="hasGovernmentScheme" className="cursor-pointer">
                  Has Government Scheme
                </Label>
              </div>

              {step5Form.watch('hasGovernmentScheme') && (
                <div className="space-y-4 pl-6 border-l-2">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="governmentScheme">Government Scheme</Label>
                      <Select
                        value={step5Form.watch('governmentScheme') || ''}
                        onValueChange={(value) => step5Form.setValue('governmentScheme', value as any)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select scheme" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Ayushman Bharat">Ayushman Bharat</SelectItem>
                          <SelectItem value="ESIC">ESIC</SelectItem>
                          <SelectItem value="CGHS">CGHS</SelectItem>
                          <SelectItem value="ECHS">ECHS</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="beneficiaryId">Beneficiary ID</Label>
                      <Input id="beneficiaryId" {...step5Form.register('beneficiaryId')} />
                    </div>
                  </div>
                </div>
              )}

              <div className="flex justify-between">
                <Button type="button" variant="outline" onClick={() => setStep(4)}>
                  <ChevronLeft className="mr-2 h-4 w-4" /> Previous
                </Button>
                <Button type="submit">
                  Next <ChevronRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </form>
          )}

          {/* Step 6: Consents & Review */}
          {step === 6 && (
            <form onSubmit={step6Form.handleSubmit(handleFinalSubmit)} className="space-y-4">
              <div className="space-y-4">
                <div className="flex items-start space-x-2">
                  <Checkbox
                    id="generalConsent"
                    checked={step6Form.watch('generalConsent')}
                    onCheckedChange={(checked) => step6Form.setValue('generalConsent', checked === true)}
                  />
                  <div className="flex-1">
                    <Label htmlFor="generalConsent" className="cursor-pointer font-medium">
                      General Consent *
                    </Label>
                    <p className="text-sm text-muted-foreground">
                      I consent to receive medical treatment and procedures as recommended by the healthcare provider.
                    </p>
                  </div>
                </div>
                {step6Form.formState.errors.generalConsent && (
                  <p className="text-sm text-destructive">{step6Form.formState.errors.generalConsent.message}</p>
                )}

                <div className="flex items-start space-x-2">
                  <Checkbox
                    id="privacyConsent"
                    checked={step6Form.watch('privacyConsent')}
                    onCheckedChange={(checked) => step6Form.setValue('privacyConsent', checked === true)}
                  />
                  <div className="flex-1">
                    <Label htmlFor="privacyConsent" className="cursor-pointer font-medium">
                      Privacy Consent *
                    </Label>
                    <p className="text-sm text-muted-foreground">
                      I consent to the collection, use, and disclosure of my personal health information as per HIPAA guidelines.
                    </p>
                  </div>
                </div>
                {step6Form.formState.errors.privacyConsent && (
                  <p className="text-sm text-destructive">{step6Form.formState.errors.privacyConsent.message}</p>
                )}

                <div className="flex items-start space-x-2">
                  <Checkbox
                    id="financialConsent"
                    checked={step6Form.watch('financialConsent')}
                    onCheckedChange={(checked) => step6Form.setValue('financialConsent', checked === true)}
                  />
                  <div className="flex-1">
                    <Label htmlFor="financialConsent" className="cursor-pointer font-medium">
                      Financial Consent *
                    </Label>
                    <p className="text-sm text-muted-foreground">
                      I understand and agree to be responsible for all charges for services rendered.
                    </p>
                  </div>
                </div>
                {step6Form.formState.errors.financialConsent && (
                  <p className="text-sm text-destructive">{step6Form.formState.errors.financialConsent.message}</p>
                )}

                <div className="flex items-start space-x-2">
                  <Checkbox
                    id="photoConsent"
                    checked={step6Form.watch('photoConsent')}
                    onCheckedChange={(checked) => step6Form.setValue('photoConsent', checked === true)}
                  />
                  <div className="flex-1">
                    <Label htmlFor="photoConsent" className="cursor-pointer font-medium">
                      Photo Consent (Optional)
                    </Label>
                    <p className="text-sm text-muted-foreground">
                      I consent to the use of my photographs for medical documentation and treatment purposes.
                    </p>
                  </div>
                </div>
              </div>

              {/* Review Summary */}
              <div className="mt-6 p-4 bg-muted rounded-lg space-y-2">
                <h3 className="font-semibold">Registration Summary</h3>
                <div className="text-sm space-y-1">
                  <div><strong>Name:</strong> {formData.personalDetails?.fullName}</div>
                  <div><strong>Age:</strong> {formData.personalDetails?.age} years</div>
                  <div><strong>Gender:</strong> {formData.personalDetails?.gender}</div>
                  <div><strong>Mobile:</strong> {formData.contact?.mobile}</div>
                  <div><strong>Address:</strong> {formData.contact?.address?.current?.city}, {formData.contact?.address?.current?.state}</div>
                </div>
              </div>

              <div className="flex justify-between">
                <Button type="button" variant="outline" onClick={() => setStep(5)}>
                  <ChevronLeft className="mr-2 h-4 w-4" /> Previous
                </Button>
                <Button type="submit" className="bg-green-600 hover:bg-green-700">
                  <CheckCircle className="mr-2 h-4 w-4" />
                  Complete Registration
                </Button>
              </div>
            </form>
          )}
        </CardContent>
      </Card>
    </div >
  )
}

