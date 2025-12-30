import { useState } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { AlertTriangle } from 'lucide-react'
import { logAuditEvent } from '@/lib/utils/auditLogger'
import { useAuthStore } from '@/store/authStore'
import { DrugInteraction } from '@/services/mock/medicationData'

interface DrugInteractionOverrideDialogProps {
  open: boolean
  onClose: () => void
  onOverride: (reason: string) => void
  interaction: DrugInteraction
  medications: string[]
}

export function DrugInteractionOverrideDialog({
  open,
  onClose,
  onOverride,
  interaction,
  medications,
}: DrugInteractionOverrideDialogProps) {
  const [overrideReason, setOverrideReason] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const user = useAuthStore((state) => state.user)

  const handleOverride = async () => {
    if (!overrideReason.trim()) {
      return
    }

    setIsSubmitting(true)
    
    // Log the override event
    if (user) {
      logAuditEvent(
        'UPDATE',
        'EMR',
        `${medications.join(' + ')}`,
        user,
        JSON.stringify({
          medications: medications,
          interaction: interaction,
          overrideReason: overrideReason,
          severity: interaction.severity,
          action: 'DRUG_INTERACTION_OVERRIDE',
        })
      )
    }

    onOverride(overrideReason)
    setIsSubmitting(false)
    setOverrideReason('')
    onClose()
  }

  const severityColors = {
    Severe: 'bg-red-600 text-white',
    High: 'bg-orange-600 text-white',
    Moderate: 'bg-yellow-600 text-white',
    Mild: 'bg-blue-600 text-white',
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-red-600">
            <AlertTriangle className="h-5 w-5" />
            Critical Drug Interaction Override
          </DialogTitle>
          <DialogDescription>
            This {interaction.severity.toLowerCase()} severity interaction requires documented justification and will be audited.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className={`p-4 ${severityColors[interaction.severity]} rounded-lg`}>
            <p className="font-semibold mb-2">
              Interaction: {interaction.withDrug}
            </p>
            <p className="text-sm mb-1">
              <strong>Effect:</strong> {interaction.effect}
            </p>
            <p className="text-sm">
              <strong>Recommendation:</strong> {interaction.recommendation}
            </p>
          </div>

          <div className="p-3 bg-muted rounded-lg">
            <p className="text-sm font-medium mb-1">Medications Involved:</p>
            <div className="flex flex-wrap gap-2">
              {medications.map((med, idx) => (
                <span key={idx} className="px-2 py-1 bg-background rounded text-sm">
                  {med}
                </span>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="override-reason" className="text-sm font-semibold">
              Override Reason <span className="text-red-500">*</span>
            </Label>
            <Textarea
              id="override-reason"
              placeholder="Document the clinical justification for overriding this drug interaction warning. This will be audited."
              value={overrideReason}
              onChange={(e) => setOverrideReason(e.target.value)}
              className="min-h-[120px]"
              required
            />
            <p className="text-xs text-muted-foreground">
              Example: "Benefits outweigh risks", "Monitoring plan in place", "No alternative available", "Emergency situation"
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={handleOverride}
            disabled={!overrideReason.trim() || isSubmitting}
          >
            {isSubmitting ? 'Processing...' : 'Override with Documentation'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

