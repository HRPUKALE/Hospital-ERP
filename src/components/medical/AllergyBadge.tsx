import { Badge } from '@/components/ui/badge'
import { AlertTriangle } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Allergy } from '@/types/patient'

interface AllergyBadgeProps {
  allergy: Allergy
  className?: string
}

export function AllergyBadge({ allergy, className }: AllergyBadgeProps) {
  const severityColors = {
    Mild: 'bg-yellow-100 text-yellow-800 border-yellow-300 dark:bg-yellow-900 dark:text-yellow-200',
    Moderate: 'bg-orange-100 text-orange-800 border-orange-300 dark:bg-orange-900 dark:text-orange-200',
    Severe: 'bg-red-100 text-red-800 border-red-300 dark:bg-red-900 dark:text-red-200',
    Anaphylactic: 'bg-red-200 text-red-900 border-red-400 dark:bg-red-950 dark:text-red-100',
  }

  return (
    <Badge
      variant="outline"
      className={cn(
        'flex items-center gap-1',
        severityColors[allergy.severity],
        className
      )}
    >
      <AlertTriangle className="h-3 w-3" />
      <span className="font-semibold">{allergy.name}</span>
      <span className="text-xs">({allergy.severity})</span>
    </Badge>
  )
}

interface AllergyListProps {
  allergies: Allergy[]
  className?: string
}

export function AllergyList({ allergies, className }: AllergyListProps) {
  if (allergies.length === 0) {
    return (
      <div className={className}>
        <p className="text-sm text-muted-foreground">No known allergies</p>
      </div>
    )
  }

  return (
    <div className={cn('flex flex-wrap gap-2', className)}>
      {allergies.map((allergy, index) => (
        <AllergyBadge key={index} allergy={allergy} />
      ))}
    </div>
  )
}

