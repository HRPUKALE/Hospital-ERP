import { useState } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { AlertTriangle, ArrowRight } from 'lucide-react'
import { PrescriptionItem } from '@/types/medical'

interface SubstitutionDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    originalMedication: PrescriptionItem
    onConfirm: (substituteMedication: string, reason: string) => void
}

export function SubstitutionDialog({
    open,
    onOpenChange,
    originalMedication,
    onConfirm
}: SubstitutionDialogProps) {
    const [substituteMedication, setSubstituteMedication] = useState('')
    const [reason, setReason] = useState('')

    const handleConfirm = () => {
        if (!substituteMedication.trim()) {
            return
        }
        onConfirm(substituteMedication, reason)
        // Reset
        setSubstituteMedication('')
        setReason('')
    }

    const handleCancel = () => {
        setSubstituteMedication('')
        setReason('')
        onOpenChange(false)
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[600px]">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-orange-600">
                        <AlertTriangle className="h-5 w-5" />
                        Therapeutic Substitution
                    </DialogTitle>
                    <DialogDescription>
                        Replace the prescribed medication with an alternative. This will be flagged for doctor review.
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-6 py-4">
                    {/* Original Medication */}
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-sm font-medium text-red-900">Original Prescription</span>
                            <Badge variant="destructive">Out of Stock</Badge>
                        </div>
                        <p className="font-semibold text-lg">{originalMedication.medicationName}</p>
                        <p className="text-sm text-muted-foreground mt-1">
                            {originalMedication.dosage} • {originalMedication.frequency} • {originalMedication.duration}
                        </p>
                    </div>

                    <div className="flex justify-center">
                        <ArrowRight className="h-6 w-6 text-muted-foreground" />
                    </div>

                    {/* Substitute Medication */}
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="substitute">Substitute Medication *</Label>
                            <Input
                                id="substitute"
                                placeholder="e.g., Generic equivalent or therapeutic alternative"
                                value={substituteMedication}
                                onChange={(e) => setSubstituteMedication(e.target.value)}
                                className="bg-background"
                            />
                            <p className="text-xs text-muted-foreground">
                                Enter the name of the medication you will dispense instead
                            </p>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="reason">Reason for Substitution *</Label>
                            <Textarea
                                id="reason"
                                placeholder="e.g., Original medication out of stock. Dispensing generic equivalent with same active ingredient and dosage."
                                value={reason}
                                onChange={(e) => setReason(e.target.value)}
                                rows={3}
                                className="resize-none"
                            />
                        </div>
                    </div>

                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                        <p className="text-sm text-blue-800">
                            <strong>Note:</strong> This substitution will be documented and flagged for the prescribing doctor to review.
                            Ensure the substitute medication has the same therapeutic effect.
                        </p>
                    </div>
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={handleCancel}>
                        Cancel
                    </Button>
                    <Button
                        onClick={handleConfirm}
                        disabled={!substituteMedication.trim() || !reason.trim()}
                    >
                        Confirm Substitution
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
