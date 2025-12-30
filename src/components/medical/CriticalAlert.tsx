import React from 'react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { AlertTriangle, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface CriticalAlertProps {
  title: string
  message: string | React.ReactNode
  type?: 'critical' | 'warning' | 'info'
  dismissible?: boolean
  onDismiss?: () => void
  className?: string
}

export function CriticalAlert({
  title,
  message,
  type = 'critical',
  dismissible = false,
  onDismiss,
  className,
}: CriticalAlertProps) {
  const alertStyles = {
    critical: 'border-medical-critical bg-red-50 dark:bg-red-950 text-red-900 dark:text-red-100',
    warning: 'border-medical-warning bg-orange-50 dark:bg-orange-950 text-orange-900 dark:text-orange-100',
    info: 'border-medical-info bg-blue-50 dark:bg-blue-950 text-blue-900 dark:text-blue-100',
  }

  return (
    <Alert className={cn(alertStyles[type], className)}>
      <AlertTriangle className="h-4 w-4" />
      <AlertTitle className="font-bold">{title}</AlertTitle>
      <AlertDescription className="mt-2">{message}</AlertDescription>
      {dismissible && onDismiss && (
        <Button
          variant="ghost"
          size="icon"
          className="absolute right-2 top-2 h-6 w-6"
          onClick={onDismiss}
        >
          <X className="h-4 w-4" />
        </Button>
      )}
    </Alert>
  )
}

