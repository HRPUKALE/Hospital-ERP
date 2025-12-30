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
import { TriageCategoryBadge } from '@/components/medical/StatusIndicator'
import { VitalSignsDisplay } from '@/components/medical/VitalSignsDisplay'
import { useAuthStore } from '@/store/authStore'
import { TriageData } from '@/types/patient'
import { Activity, Thermometer, Heart, Wind, Droplet } from 'lucide-react'
import toast from 'react-hot-toast'

const triageSchema = z.object({
  temperature: z.number().min(30).max(45),
  systolicBP: z.number().min(50).max(250),
  diastolicBP: z.number().min(30).max(150),
  pulse: z.number().min(30).max(200),
  respiratoryRate: z.number().min(5).max(50),
  spO2: z.number().min(50).max(100),
  painScore: z.number().min(0).max(10),
  weight: z.number().min(1).max(300),
  height: z.number().min(30).max(250),
  chiefComplaint: z.string().min(1, 'Chief complaint is required'),
  duration: z.string().min(1, 'Duration is required'),
  severity: z.enum(['Mild', 'Moderate', 'Severe']),
  triageCategory: z.enum(['Red', 'Orange', 'Yellow', 'Green', 'Blue']),
  nurseNotes: z.string().optional(),
})

type TriageFormData = z.infer<typeof triageSchema>

interface TriageFormProps {
  patientId: string
  onComplete?: (triageData: TriageData) => void
}

export function TriageForm({ patientId, onComplete }: TriageFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const user = useAuthStore((state) => state.user)

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
  } = useForm<TriageFormData>({
    resolver: zodResolver(triageSchema),
    defaultValues: {
      temperature: 37.0,
      systolicBP: 120,
      diastolicBP: 80,
      pulse: 72,
      respiratoryRate: 18,
      spO2: 98,
      painScore: 0,
      weight: 70,
      height: 170,
      severity: 'Mild',
      triageCategory: 'Green',
    },
  })

  const vitals = watch()

  const calculateBMI = () => {
    const heightInMeters = vitals.height / 100
    return (vitals.weight / (heightInMeters * heightInMeters)).toFixed(1)
  }

  const onSubmit = async (data: TriageFormData) => {
    if (!user) {
      toast.error('User not authenticated')
      return
    }

    setIsSubmitting(true)
    try {
      const bmi = parseFloat(calculateBMI())

      const triageData: TriageData = {
        vitals: {
          temperature: data.temperature,
          bloodPressure: {
            systolic: data.systolicBP,
            diastolic: data.diastolicBP,
            position: 'Sitting',
          },
          pulse: {
            rate: data.pulse,
            rhythm: 'Regular',
            volume: 'Normal',
          },
          respiratoryRate: data.respiratoryRate,
          spO2: data.spO2,
          painScore: data.painScore,
          weight: data.weight,
          height: data.height,
          bmi,
        },
        triage: {
          chiefComplaint: data.chiefComplaint,
          duration: data.duration,
          severity: data.severity,
          triageCategory: data.triageCategory,
          assignedPriority: data.triageCategory === 'Red' ? 1 : data.triageCategory === 'Orange' ? 2 : 3,
          initialAssessment: data.nurseNotes || '',
          nurseNotes: data.nurseNotes || '',
          covidScreening: {
            fever: data.temperature > 37.5,
            cough: false,
            breathlessness: data.respiratoryRate > 20,
            travelHistory: false,
            contactHistory: false,
          },
        },
        recordedBy: user.id,
        recordedAt: new Date(),
      }

      // In real app, would save to backend
      console.log('Triage data:', triageData)
      toast.success('Triage data recorded successfully')
      onComplete?.(triageData)
    } catch (error) {
      toast.error('Failed to record triage data')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Triage & Vital Signs</CardTitle>
          <CardDescription>Record patient vitals and assign triage category</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Vital Signs Section */}
            <div>
              <h3 className="font-semibold mb-4 flex items-center gap-2">
                <Activity className="h-4 w-4" />
                Vital Signs
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="temperature" className="flex items-center gap-2">
                    <Thermometer className="h-4 w-4" />
                    Temperature (°C)
                  </Label>
                  <Input
                    id="temperature"
                    type="number"
                    step="0.1"
                    {...register('temperature', { valueAsNumber: true })}
                    disabled={isSubmitting}
                  />
                  {errors.temperature && (
                    <p className="text-xs text-destructive">{errors.temperature.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="systolicBP">Systolic BP (mmHg)</Label>
                  <Input
                    id="systolicBP"
                    type="number"
                    {...register('systolicBP', { valueAsNumber: true })}
                    disabled={isSubmitting}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="diastolicBP">Diastolic BP (mmHg)</Label>
                  <Input
                    id="diastolicBP"
                    type="number"
                    {...register('diastolicBP', { valueAsNumber: true })}
                    disabled={isSubmitting}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="pulse" className="flex items-center gap-2">
                    <Heart className="h-4 w-4" />
                    Pulse (bpm)
                  </Label>
                  <Input
                    id="pulse"
                    type="number"
                    {...register('pulse', { valueAsNumber: true })}
                    disabled={isSubmitting}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="respiratoryRate" className="flex items-center gap-2">
                    <Wind className="h-4 w-4" />
                    Respiratory Rate (/min)
                  </Label>
                  <Input
                    id="respiratoryRate"
                    type="number"
                    {...register('respiratoryRate', { valueAsNumber: true })}
                    disabled={isSubmitting}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="spO2" className="flex items-center gap-2">
                    <Droplet className="h-4 w-4" />
                    SpO2 (%)
                  </Label>
                  <Input
                    id="spO2"
                    type="number"
                    {...register('spO2', { valueAsNumber: true })}
                    disabled={isSubmitting}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="painScore">Pain Score (0-10)</Label>
                  <Input
                    id="painScore"
                    type="number"
                    min="0"
                    max="10"
                    {...register('painScore', { valueAsNumber: true })}
                    disabled={isSubmitting}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="weight">Weight (kg)</Label>
                  <Input
                    id="weight"
                    type="number"
                    step="0.1"
                    {...register('weight', { valueAsNumber: true })}
                    disabled={isSubmitting}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="height">Height (cm)</Label>
                  <Input
                    id="height"
                    type="number"
                    {...register('height', { valueAsNumber: true })}
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              {/* BMI Display */}
              <div className="mt-4 p-3 bg-muted rounded-lg">
                <div className="text-sm">
                  <strong>BMI:</strong> {calculateBMI()} kg/m²
                </div>
              </div>

              {/* Vitals Preview */}
              <div className="mt-4">
                <VitalSignsDisplay
                  vitals={{
                    temperature: vitals.temperature,
                    bloodPressure: {
                      systolic: vitals.systolicBP,
                      diastolic: vitals.diastolicBP,
                    },
                    pulse: vitals.pulse,
                    respiratoryRate: vitals.respiratoryRate,
                    spO2: vitals.spO2,
                  }}
                />
              </div>
            </div>

            {/* Triage Assessment Section */}
            <div className="border-t pt-6">
              <h3 className="font-semibold mb-4">Triage Assessment</h3>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="chiefComplaint">Chief Complaint *</Label>
                  <Textarea
                    id="chiefComplaint"
                    placeholder="e.g., Chest pain, Fever, Headache"
                    {...register('chiefComplaint')}
                    rows={2}
                    disabled={isSubmitting}
                  />
                  {errors.chiefComplaint && (
                    <p className="text-sm text-destructive">{errors.chiefComplaint.message}</p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="duration">Duration *</Label>
                    <Input
                      id="duration"
                      placeholder="e.g., 2 hours, 3 days"
                      {...register('duration')}
                      disabled={isSubmitting}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="severity">Severity *</Label>
                    <Select
                      value={watch('severity')}
                      onValueChange={(value) => setValue('severity', value as any)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Mild">Mild</SelectItem>
                        <SelectItem value="Moderate">Moderate</SelectItem>
                        <SelectItem value="Severe">Severe</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="triageCategory">Triage Category *</Label>
                  <Select
                    value={watch('triageCategory')}
                    onValueChange={(value) => setValue('triageCategory', value as any)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Red">RED - Immediate (Life-threatening)</SelectItem>
                      <SelectItem value="Orange">ORANGE - Very Urgent (&lt;10 minutes)</SelectItem>
                      <SelectItem value="Yellow">YELLOW - Urgent (&lt;1 hour)</SelectItem>
                      <SelectItem value="Green">GREEN - Standard (&lt;2 hours)</SelectItem>
                      <SelectItem value="Blue">BLUE - Expectant (Palliative)</SelectItem>
                    </SelectContent>
                  </Select>
                  {watch('triageCategory') && (
                    <div className="mt-2">
                      <TriageCategoryBadge category={watch('triageCategory') as any} />
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="nurseNotes">Nurse Notes</Label>
                  <Textarea
                    id="nurseNotes"
                    placeholder="Additional observations and notes"
                    {...register('nurseNotes')}
                    rows={3}
                    disabled={isSubmitting}
                  />
                </div>
              </div>
            </div>

            <Button type="submit" className="w-full" disabled={isSubmitting} size="lg">
              {isSubmitting ? 'Recording...' : 'Record Triage Data'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

