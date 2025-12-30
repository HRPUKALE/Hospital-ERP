import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { Thermometer, Heart, Wind, Droplet, Activity } from 'lucide-react'

interface VitalSign {
  name: string
  value: string | number
  unit: string
  status: 'normal' | 'warning' | 'critical'
  icon: React.ComponentType<{ className?: string }>
}

interface VitalSignsDisplayProps {
  vitals: {
    temperature?: number
    bloodPressure?: { systolic: number; diastolic: number }
    pulse?: number
    respiratoryRate?: number
    spO2?: number
    bloodGlucose?: number
  }
  className?: string
}

export function VitalSignsDisplay({ vitals, className }: VitalSignsDisplayProps) {
  const vitalSigns: VitalSign[] = []

  if (vitals.temperature !== undefined) {
    const status = vitals.temperature > 37.5 ? 'critical' : vitals.temperature > 37 ? 'warning' : 'normal'
    vitalSigns.push({
      name: 'Temperature',
      value: vitals.temperature.toFixed(1),
      unit: '°C',
      status,
      icon: Thermometer,
    })
  }

  if (vitals.bloodPressure) {
    const { systolic, diastolic } = vitals.bloodPressure
    const status = systolic > 140 || diastolic > 90 || systolic < 90 || diastolic < 60 ? 'critical' : 'normal'
    vitalSigns.push({
      name: 'Blood Pressure',
      value: `${systolic}/${diastolic}`,
      unit: 'mmHg',
      status,
      icon: Heart,
    })
  }

  if (vitals.pulse !== undefined) {
    const status = vitals.pulse > 100 || vitals.pulse < 60 ? 'warning' : 'normal'
    vitalSigns.push({
      name: 'Pulse',
      value: vitals.pulse,
      unit: 'bpm',
      status,
      icon: Activity,
    })
  }

  if (vitals.respiratoryRate !== undefined) {
    const status = vitals.respiratoryRate > 20 || vitals.respiratoryRate < 12 ? 'warning' : 'normal'
    vitalSigns.push({
      name: 'Respiratory Rate',
      value: vitals.respiratoryRate,
      unit: '/min',
      status,
      icon: Wind,
    })
  }

  if (vitals.spO2 !== undefined) {
    const status = vitals.spO2 < 94 ? 'critical' : vitals.spO2 < 96 ? 'warning' : 'normal'
    vitalSigns.push({
      name: 'SpO2',
      value: vitals.spO2,
      unit: '%',
      status,
      icon: Droplet,
    })
  }

  if (vitals.bloodGlucose !== undefined) {
    const status = vitals.bloodGlucose > 200 || vitals.bloodGlucose < 70 ? 'critical' : 'normal'
    vitalSigns.push({
      name: 'Blood Glucose',
      value: vitals.bloodGlucose,
      unit: 'mg/dL',
      status,
      icon: Droplet,
    })
  }

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>Vital Signs</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {vitalSigns.map((vital) => {
            const Icon = vital.icon
            return (
              <div
                key={vital.name}
                className={cn(
                  'p-4 rounded-lg border',
                  vital.status === 'critical' && 'border-medical-critical bg-red-50 dark:bg-red-950',
                  vital.status === 'warning' && 'border-medical-warning bg-orange-50 dark:bg-orange-950',
                  vital.status === 'normal' && 'border-medical-stable bg-green-50 dark:bg-green-950'
                )}
              >
                <div className="flex items-center gap-2 mb-2">
                  <Icon className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium">{vital.name}</span>
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="text-2xl font-bold">{vital.value}</span>
                  <span className="text-sm text-muted-foreground">{vital.unit}</span>
                </div>
                <Badge
                  variant="outline"
                  className={cn(
                    'mt-2',
                    vital.status === 'critical' && 'border-medical-critical text-medical-critical',
                    vital.status === 'warning' && 'border-medical-warning text-medical-warning',
                    vital.status === 'normal' && 'border-medical-stable text-medical-stable'
                  )}
                >
                  {vital.status === 'critical' ? 'Critical' : vital.status === 'warning' ? 'Warning' : 'Normal'}
                </Badge>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}

