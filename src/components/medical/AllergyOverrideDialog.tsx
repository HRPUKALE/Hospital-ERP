import { useState } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { AlertTriangle } from 'lucide-react'
import { logAuditEvent } from '@/lib/utils/auditLogger'
import { useAuthStore } from '@/store/authStore'

interface AllergyOverrideDialogProps {
  open: boolean
  onClose: () => void
  onOverride: (reason: string) => void
  allergyName: string
  medicationName: string
}

export function AllergyOverrideDialog({
  open,
  onClose,
  onOverride,
  allergyName,
  medicationName,
}: AllergyOverrideDialogProps) {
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
        'PATIENT',
        allergyName,
        user,
        JSON.stringify({
          allergy: allergyName,
          medication: medicationName,
          overrideReason: overrideReason,
          action: 'ALLERGY_OVERRIDE',
        })
      )
    }

    onOverride(overrideReason)
    setIsSubmitting(false)
    setOverrideReason('')
    onClose()
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-red-600">
            <AlertTriangle className="h-5 w-5" />
            Allergy Override Required
          </DialogTitle>
          <DialogDescription>
            This action requires documented justification and will be audited.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="p-4 bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 rounded-lg">
            <p className="font-semibold text-red-900 dark:text-red-100 mb-2">
              Patient is allergic to: <span className="underline">{allergyName}</span>
            </p>
            <p className="text-sm text-red-800 dark:text-red-200">
              Prescribing medication: <span className="font-medium">{medicationName}</span>
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="override-reason" className="text-sm font-semibold">
              Override Reason <span className="text-red-500">*</span>
            </Label>
            <Textarea
              id="override-reason"
              placeholder="Document the clinical justification for overriding this allergy warning. This will be audited."
              value={overrideReason}
              onChange={(e) => setOverrideReason(e.target.value)}
              className="min-h-[120px]"
              required
            />
            <p className="text-xs text-muted-foreground">
              Example: "Patient has been desensitized", "Alternative medication not available", "Emergency situation"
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

