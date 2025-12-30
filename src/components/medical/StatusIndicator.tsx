import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

export type PatientStatus = 'stable' | 'critical' | 'warning' | 'discharged' | 'admitted'

interface StatusIndicatorProps {
  status: PatientStatus
  label?: string
  className?: string
}

const statusConfig: Record<PatientStatus, { color: string; label: string }> = {
  stable: {
    color: 'bg-medical-stable text-white border-medical-stable',
    label: 'Stable',
  },
  critical: {
    color: 'bg-medical-critical text-white border-medical-critical',
    label: 'Critical',
  },
  warning: {
    color: 'bg-medical-warning text-white border-medical-warning',
    label: 'Warning',
  },
  discharged: {
    color: 'bg-purple-500 text-white border-purple-500',
    label: 'Discharged',
  },
  admitted: {
    color: 'bg-medical-info text-white border-medical-info',
    label: 'Admitted',
  },
}

export function StatusIndicator({ status, label, className }: StatusIndicatorProps) {
  const config = statusConfig[status]

  return (
    <Badge
      variant="outline"
      className={cn(config.color, 'font-semibold', className)}
    >
      {label || config.label}
    </Badge>
  )
}

interface TriageCategoryBadgeProps {
  category: 'Red' | 'Orange' | 'Yellow' | 'Green' | 'Blue'
  className?: string
}

export function TriageCategoryBadge({ category, className }: TriageCategoryBadgeProps) {
  const categoryConfig = {
    Red: { color: 'bg-red-600 text-white', label: 'RED - Immediate' },
    Orange: { color: 'bg-orange-500 text-white', label: 'ORANGE - Very Urgent' },
    Yellow: { color: 'bg-yellow-500 text-white', label: 'YELLOW - Urgent' },
    Green: { color: 'bg-green-500 text-white', label: 'GREEN - Standard' },
    Blue: { color: 'bg-blue-500 text-white', label: 'BLUE - Expectant' },
  }

  const config = categoryConfig[category]

  return (
    <Badge
      variant="outline"
      className={cn(config.color, 'font-bold', className)}
    >
      {config.label}
    </Badge>
  )
}

