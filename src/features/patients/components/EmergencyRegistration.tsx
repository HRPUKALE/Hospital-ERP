import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import { generateEmergencyUHD } from '@/lib/utils'
import { patientService } from '@/services/mock/patientService'
import { CriticalAlert } from '@/components/medical/CriticalAlert'
import { AlertTriangle, Zap } from 'lucide-react'
import toast from 'react-hot-toast'
import { Patient } from '@/types/patient'
import { useEmergencyMode } from '@/hooks/useEmergencyMode'

const emergencySchema = z.object({
  name: z.string().min(1, 'Name is required (or "Unknown")'),
  approximateAge: z.string().min(1, 'Age is required'),
  gender: z.enum(['Male', 'Female', 'Other', 'Unknown']),
  contactPersonPhone: z.string().min(10, 'Contact phone is required'),
  broughtBy: z.enum(['Self', 'Ambulance', 'Relative', 'Police', 'Other']),
  condition: z.string().min(1, 'Condition description is required'),
  isMLC: z.boolean().default(false),
})

type EmergencyFormData = z.infer<typeof emergencySchema>

export function EmergencyRegistration() {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const navigate = useNavigate()
  const { activateEmergency } = useEmergencyMode()
  const user = useAuthStore((state) => state.user)

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
  } = useForm<EmergencyFormData>({
    resolver: zodResolver(emergencySchema),
    defaultValues: {
      name: 'Unknown',
      approximateAge: 'Adult',
      gender: 'Unknown',
      broughtBy: 'Ambulance',
    },
  })

  const onSubmit = async (data: EmergencyFormData) => {
    if (!user) {
      toast.error('User not authenticated')
      return
    }

    setIsSubmitting(true)
    try {
      // Generate emergency UHD
      const emergencyUHD = generateEmergencyUHD()

      // Create minimal patient record
      const emergencyPatient: Partial<Patient> = {
        uhd: emergencyUHD,
        personalDetails: {
          fullName: data.name === 'Unknown' ? 'Unknown Patient' : data.name,
          dateOfBirth: new Date(2000, 0, 1), // Placeholder DOB
          age: data.approximateAge === 'Adult' ? 35 : data.approximateAge === 'Child' ? 8 : 70,
          gender: data.gender,
          nationality: 'Indian',
          languages: ['English'],
        },
        // Indian Market Field: MLC
        isMLC: data.isMLC,
        mlcNumber: data.isMLC ? `MLC-${new Date().getFullYear()}-${Math.floor(Math.random() * 10000)}` : undefined,

        hospitalId: user?.hospitalId || 'hosp-1',
        contact: {
          mobile: data.contactPersonPhone,
          address: {
            current: {
              line1: 'Emergency Registration',
              city: 'Unknown',
              state: 'Unknown',
              pincode: '000000',
              country: 'India',
            },
          },
          emergencyContacts: [
            {
              name: 'Emergency Contact',
              mobile: data.contactPersonPhone,
              relationship: 'Other',
            },
          ],
        },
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
          diet: 'Other',
          physicalActivity: 'Sedentary',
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
      }

      const newPatient = await patientService.create(emergencyPatient as Patient)

      // Activate emergency mode
      activateEmergency(newPatient.id, `Emergency: ${data.condition}`)

      toast.success('Emergency patient registered. Emergency mode activated.')
      navigate(`/patients/${newPatient.id}`)
    } catch (error) {
      toast.error('Emergency registration failed')
      console.error(error)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      <CriticalAlert
        title="EMERGENCY REGISTRATION"
        message="This is a minimal registration for emergency cases. Full registration can be completed later."
        type="critical"
        dismissible={false}
      />

      <Card className="border-red-500">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-red-600 dark:text-red-400">
            <Zap className="h-5 w-5" />
            Emergency Patient Registration
          </CardTitle>
          <CardDescription>
            Minimal registration for critical cases. Only essential fields required.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Patient Name *</Label>
              <Input
                id="name"
                placeholder="Enter name or 'Unknown'"
                {...register('name')}
                disabled={isSubmitting}
              />
              {errors.name && (
                <p className="text-sm text-destructive">{errors.name.message}</p>
              )}
              <p className="text-xs text-muted-foreground">
                Enter "Unknown" if patient is unconscious or unable to provide name
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="approximateAge">Approximate Age *</Label>
                <Select
                  value={watch('approximateAge')}
                  onValueChange={(value) => setValue('approximateAge', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select age group" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Child">Child (0-12 years)</SelectItem>
                    <SelectItem value="Adult">Adult (13-64 years)</SelectItem>
                    <SelectItem value="Elderly">Elderly (65+ years)</SelectItem>
                  </SelectContent>
                </Select>
                {errors.approximateAge && (
                  <p className="text-sm text-destructive">{errors.approximateAge.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="gender">Gender *</Label>
                <Select
                  value={watch('gender')}
                  onValueChange={(value) => setValue('gender', value as any)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Male">Male</SelectItem>
                    <SelectItem value="Female">Female</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                    <SelectItem value="Unknown">Unknown</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="contactPersonPhone">Contact Person Phone *</Label>
              <Input
                id="contactPersonPhone"
                type="tel"
                placeholder="10-digit mobile number"
                {...register('contactPersonPhone')}
                disabled={isSubmitting}
              />
              {errors.contactPersonPhone && (
                <p className="text-sm text-destructive">{errors.contactPersonPhone.message}</p>
              )}
              <p className="text-xs text-muted-foreground">
                Phone number of relative, friend, or person who brought the patient
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="broughtBy">Brought By *</Label>
              <Select
                value={watch('broughtBy')}
                onValueChange={(value) => setValue('broughtBy', value as any)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Self">Self</SelectItem>
                  <SelectItem value="Ambulance">Ambulance</SelectItem>
                  <SelectItem value="Relative">Relative</SelectItem>
                  <SelectItem value="Police">Police</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center space-x-2 border p-3 rounded-md bg-red-50 dark:bg-red-900/20 border-red-200">
              <Checkbox
                id="isMLC"
                checked={watch('isMLC')}
                onCheckedChange={(checked) => setValue('isMLC', checked === true)}
              />
              <div>
                <Label htmlFor="isMLC" className="cursor-pointer font-bold text-red-700 dark:text-red-400">
                  Medico-Legal Case (MLC)
                </Label>
                <p className="text-xs text-muted-foreground">
                  Check if this case involves police intimation (Accident, Assault, Poisoning, etc.)
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="condition">Condition/Chief Complaint *</Label>
              <Textarea
                id="condition"
                placeholder="e.g., Cardiac arrest, Trauma, Unconscious"
                {...register('condition')}
                rows={3}
                disabled={isSubmitting}
              />
              {errors.condition && (
                <p className="text-sm text-destructive">{errors.condition.message}</p>
              )}
            </div>

            <div className="flex gap-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate('/patients')}
                disabled={isSubmitting}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 bg-red-600 hover:bg-red-700"
              >
                {isSubmitting ? (
                  'Registering...'
                ) : (
                  <>
                    <AlertTriangle className="mr-2 h-4 w-4" />
                    Register Emergency Patient
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div >
  )
}

