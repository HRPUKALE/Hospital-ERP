import { useState } from 'react'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Bed } from '@/services/mock/wardService'

interface BedFormDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    wardId: string
    wardName: string
    onSave: (bedData: Partial<Bed>) => void
}

export function BedFormDialog({ open, onOpenChange, wardId, wardName, onSave }: BedFormDialogProps) {
    const [formData, setFormData] = useState({
        number: '',
        bedType: 'General' as Bed['bedType'],
        dailyRate: 1500,
        nurseStation: '',
    })

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        onSave({
            ...formData,
            wardId,
            wardName,
            status: 'available',
            hospitalId: 'hosp-1',
        })
        setFormData({
            number: '',
            bedType: 'General',
            dailyRate: 1500,
            nurseStation: '',
        })
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Add New Bed</DialogTitle>
                    <DialogDescription>Add a new bed to {wardName}</DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="number">Bed Number</Label>
                        <Input
                            id="number"
                            value={formData.number}
                            onChange={(e) => setFormData({ ...formData, number: e.target.value })}
                            placeholder="e.g., 101, B-12"
                            required
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="bedType">Bed Type</Label>
                        <Select
                            value={formData.bedType}
                            onValueChange={(value) => setFormData({ ...formData, bedType: value as any })}
                        >
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="General">General</SelectItem>
                                <SelectItem value="Private">Private</SelectItem>
                                <SelectItem value="Semi-Private">Semi-Private</SelectItem>
                                <SelectItem value="ICU">ICU</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="dailyRate">Daily Rate (₹)</Label>
                        <Input
                            id="dailyRate"
                            type="number"
                            value={formData.dailyRate}
                            onChange={(e) => setFormData({ ...formData, dailyRate: parseInt(e.target.value) })}
                            required
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="nurseStation">Nurse Station</Label>
                        <Input
                            id="nurseStation"
                            value={formData.nurseStation}
                            onChange={(e) => setFormData({ ...formData, nurseStation: e.target.value })}
                            placeholder="e.g., NS-1"
                        />
                    </div>
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                            Cancel
                        </Button>
                        <Button type="submit">Add Bed</Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
