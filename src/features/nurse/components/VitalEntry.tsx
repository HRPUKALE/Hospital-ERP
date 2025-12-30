import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { VitalSignsDisplay } from '@/components/medical/VitalSignsDisplay'
import { EarlyWarningScoreDisplay } from './EarlyWarningScoreDisplay'
import { useAuthStore } from '@/store/authStore'
import { Activity, Thermometer, Heart, Wind, Droplet, Brain } from 'lucide-react'
import toast from 'react-hot-toast'
import type { ConsciousnessLevel } from '@/types/nursing'

const vitalSchema = z.object({
  temperature: z.number().min(30).max(45),
  systolicBP: z.number().min(50).max(250),
  diastolicBP: z.number().min(30).max(150),
  pulse: z.number().min(30).max(200),
  respiratoryRate: z.number().min(5).max(50),
  spO2: z.number().min(50).max(100),
  painScore: z.number().min(0).max(10),
  consciousness: z.enum(['Alert', 'Voice', 'Pain', 'Unresponsive']),
  weight: z.number().min(1).max(300).optional(),
  height: z.number().min(30).max(250).optional(),
})

type VitalFormData = z.infer<typeof vitalSchema>

interface VitalEntryProps {
  patientId: string
  patientName: string
  onSave?: (vitals: VitalFormData) => void
}

export function VitalEntry({ patientId, patientName, onSave }: VitalEntryProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [consciousness, setConsciousness] = useState<ConsciousnessLevel>('Alert')
  const user = useAuthStore((state) => state.user)

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
  } = useForm<VitalFormData>({
    resolver: zodResolver(vitalSchema),
    defaultValues: {
      temperature: 37.0,
      systolicBP: 120,
      diastolicBP: 80,
      pulse: 72,
      respiratoryRate: 18,
      spO2: 98,
      painScore: 0,
      consciousness: 'Alert',
    },
  })

  const vitals = watch()

  const onSubmit = async (data: VitalFormData) => {
    if (!user) {
      toast.error('User not authenticated')
      return
    }

    setIsSubmitting(true)
    try {
      // In real app, would save to backend
      toast.success('Vital signs recorded successfully')
      onSave?.(data)
    } catch (error) {
      toast.error('Failed to record vital signs')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Record Vital Signs</CardTitle>
        <CardDescription>Patient: {patientName}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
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
                className="text-lg"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="systolicBP">Systolic BP</Label>
              <Input
                id="systolicBP"
                type="number"
                {...register('systolicBP', { valueAsNumber: true })}
                disabled={isSubmitting}
                className="text-lg"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="diastolicBP">Diastolic BP</Label>
              <Input
                id="diastolicBP"
                type="number"
                {...register('diastolicBP', { valueAsNumber: true })}
                disabled={isSubmitting}
                className="text-lg"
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
                className="text-lg"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="respiratoryRate" className="flex items-center gap-2">
                <Wind className="h-4 w-4" />
                Resp. Rate (/min)
              </Label>
              <Input
                id="respiratoryRate"
                type="number"
                {...register('respiratoryRate', { valueAsNumber: true })}
                disabled={isSubmitting}
                className="text-lg"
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
                className="text-lg"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="painScore" className="flex items-center gap-2">
                <Activity className="h-4 w-4" />
                Pain Score (0-10)
              </Label>
              <Input
                id="painScore"
                type="number"
                min="0"
                max="10"
                {...register('painScore', { valueAsNumber: true })}
                disabled={isSubmitting}
                className="text-lg"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="consciousness" className="flex items-center gap-2">
                <Brain className="h-4 w-4" />
                Consciousness Level
              </Label>
              <Select
                value={consciousness}
                onValueChange={(value) => {
                  setConsciousness(value as ConsciousnessLevel)
                  setValue('consciousness', value as ConsciousnessLevel)
                }}
              >
                <SelectTrigger className="text-lg" disabled={isSubmitting}>
                  <SelectValue placeholder="Select level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Alert">Alert (Fully conscious)</SelectItem>
                  <SelectItem value="Voice">Voice (Responds to voice)</SelectItem>
                  <SelectItem value="Pain">Pain (Responds to pain only)</SelectItem>
                  <SelectItem value="Unresponsive">Unresponsive</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="border-t pt-4">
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

          {/* Early Warning Score Display */}
          <div className="border-t pt-4">
            <EarlyWarningScoreDisplay
              vitals={{
                respiratoryRate: vitals.respiratoryRate,
                spo2: vitals.spO2,
                temperature: vitals.temperature,
                systolicBP: vitals.systolicBP,
                heartRate: vitals.pulse,
                consciousness: consciousness,
              }}
              showDetails={true}
            />
          </div>

          <Button type="submit" className="w-full" size="lg" disabled={isSubmitting}>
            {isSubmitting ? 'Recording...' : 'Record Vital Signs'}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}

