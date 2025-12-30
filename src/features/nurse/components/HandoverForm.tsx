import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useAuthStore } from '@/store/authStore'
import {
    ClipboardCheck,
    User,
    Bed,
    AlertTriangle,
    CheckCircle2,
    Clock,
    MessageSquare
} from 'lucide-react'
import toast from 'react-hot-toast'
import type { ShiftHandover, ShiftType } from '@/types/nursing'
import { getMockUsers } from '@/services/mock/staffData'

const handoverSchema = z.object({
    patientName: z.string().min(1, 'Patient name is required'),
    bedNumber: z.string().min(1, 'Bed number is required'),
    shiftType: z.enum(['day', 'night', 'evening']),

    // SBAR Components
    situation: z.string().min(10, 'Please provide current patient status (min 10 characters)'),
    background: z.string().min(10, 'Please provide relevant medical history (min 10 characters)'),
    assessment: z.string().min(10, 'Please provide your assessment (min 10 characters)'),
    recommendation: z.string().min(10, 'Please provide recommendations (min 10 characters)'),

    // Additional Information
    criticalInfo: z.string().optional(),
    pendingTasks: z.string().optional(),
    pendingOrders: z.string().optional(),
    familyUpdates: z.string().optional(),
})

type HandoverFormData = z.infer<typeof handoverSchema>

interface HandoverFormProps {
    patientId?: string
    patientName?: string
    bedNumber?: string
    onSubmit?: (handover: HandoverFormData) => void
}

export function HandoverForm({
    patientId,
    patientName: initialPatientName,
    bedNumber: initialBedNumber,
    onSubmit: onSubmitCallback
}: HandoverFormProps) {
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [shiftType, setShiftType] = useState<ShiftType>('day')
    const user = useAuthStore((state) => state.user)
    const patients = getMockUsers().filter(u => u.role === 'patient')

    const {
        register,
        handleSubmit,
        formState: { errors },
        setValue,
        watch,
    } = useForm<HandoverFormData>({
        resolver: zodResolver(handoverSchema),
        defaultValues: {
            patientName: initialPatientName || '',
            bedNumber: initialBedNumber || '',
            shiftType: 'day',
            situation: '',
            background: '',
            assessment: '',
            recommendation: '',
            criticalInfo: '',
            pendingTasks: '',
            pendingOrders: '',
            familyUpdates: '',
        },
    })

    const formData = watch()

    const onSubmit = async (data: HandoverFormData) => {
        if (!user) {
            toast.error('User not authenticated')
            return
        }

        setIsSubmitting(true)
        try {
            // In real app, would save to backend
            console.log('Handover data:', {
                ...data,
                patientId,
                fromNurseId: user.id,
                fromNurseName: user.name,
                handoverDate: new Date(),
            })

            toast.success('Handover documented successfully')
            onSubmitCallback?.(data)
        } catch (error) {
            toast.error('Failed to document handover')
        } finally {
            setIsSubmitting(false)
        }
    }

    const getShiftBadgeColor = (shift: ShiftType): string => {
        switch (shift) {
            case 'day':
                return 'bg-yellow-100 text-yellow-800 border-yellow-300'
            case 'evening':
                return 'bg-orange-100 text-orange-800 border-orange-300'
            case 'night':
                return 'bg-blue-100 text-blue-800 border-blue-300'
        }
    }

    return (
        <Card className="border-l-4 border-l-teal-500">
            <CardHeader>
                <div className="flex items-center justify-between">
                    <div>
                        <CardTitle className="flex items-center gap-2">
                            <ClipboardCheck className="h-5 w-5 text-teal-600" />
                            Shift Handover - SBAR Format
                        </CardTitle>
                        <CardDescription>Document patient handover using SBAR structure</CardDescription>
                    </div>
                    <Badge variant="outline" className={getShiftBadgeColor(shiftType)}>
                        {shiftType.charAt(0).toUpperCase() + shiftType.slice(1)} Shift
                    </Badge>
                </div>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                    {/* Patient Information */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-slate-50 dark:bg-slate-900 rounded-lg">
                        <div className="space-y-2">
                            <Label htmlFor="patientName" className="flex items-center gap-2">
                                <User className="h-4 w-4" />
                                Patient Name *
                            </Label>
                            <Select
                                value={formData.patientName}
                                onValueChange={(value) => {
                                    setValue('patientName', value)
                                    // Auto-fill Bed Number based on mock assignment logic
                                    // In real app, this would come from the patient object
                                    const mockBedMap: Record<string, string> = {
                                        [patients[0]?.name || 'p1']: 'A-101',
                                        [patients[1]?.name || 'p2']: 'A-102',
                                        [patients[2]?.name || 'p3']: 'A-103',
                                        [patients[3]?.name || 'p4']: 'A-104',
                                    }
                                    const bed = mockBedMap[value] || 'Unassigned'
                                    setValue('bedNumber', bed)
                                }}
                            >
                                <SelectTrigger
                                    className={errors.patientName ? 'border-red-500' : ''}
                                    disabled={isSubmitting || !!initialPatientName}
                                >
                                    <SelectValue placeholder="Select patient" />
                                </SelectTrigger>
                                <SelectContent className="max-h-[200px]">
                                    {/* Only show assigned patients (Mocking first 4) */}
                                    {patients.slice(0, 4).map(p => (
                                        <SelectItem key={p.id} value={p.name}>{p.name}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {errors.patientName && (
                                <p className="text-sm text-red-500">{errors.patientName.message}</p>
                            )}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="bedNumber" className="flex items-center gap-2">
                                <Bed className="h-4 w-4" />
                                Bed Number *
                            </Label>
                            <Input
                                id="bedNumber"
                                {...register('bedNumber')}
                                disabled={isSubmitting || !!initialBedNumber}
                                className={errors.bedNumber ? 'border-red-500' : ''}
                            />
                            {errors.bedNumber && (
                                <p className="text-sm text-red-500">{errors.bedNumber.message}</p>
                            )}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="shiftType" className="flex items-center gap-2">
                                <Clock className="h-4 w-4" />
                                Shift Type *
                            </Label>
                            <Select
                                value={shiftType}
                                onValueChange={(value) => {
                                    setShiftType(value as ShiftType)
                                    setValue('shiftType', value as ShiftType)
                                }}
                            >
                                <SelectTrigger disabled={isSubmitting}>
                                    <SelectValue placeholder="Select shift" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="day">Day Shift (7 AM - 3 PM)</SelectItem>
                                    <SelectItem value="evening">Evening Shift (3 PM - 11 PM)</SelectItem>
                                    <SelectItem value="night">Night Shift (11 PM - 7 AM)</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    {/* SBAR Components */}
                    <div className="space-y-4">
                        <div className="flex items-center gap-2 text-lg font-semibold text-teal-700 dark:text-teal-400">
                            <MessageSquare className="h-5 w-5" />
                            SBAR Handover
                        </div>

                        {/* Situation */}
                        <div className="space-y-2">
                            <Label htmlFor="situation" className="text-base font-semibold">
                                S - Situation *
                                <span className="text-sm font-normal text-muted-foreground ml-2">
                                    (Current patient status, reason for admission)
                                </span>
                            </Label>
                            <Textarea
                                id="situation"
                                {...register('situation')}
                                disabled={isSubmitting}
                                rows={3}
                                placeholder="e.g., 65-year-old male, post-op day 2 following appendectomy. Currently stable, pain controlled with oral analgesics."
                                className={errors.situation ? 'border-red-500' : ''}
                            />
                            {errors.situation && (
                                <p className="text-sm text-red-500">{errors.situation.message}</p>
                            )}
                        </div>

                        {/* Background */}
                        <div className="space-y-2">
                            <Label htmlFor="background" className="text-base font-semibold">
                                B - Background *
                                <span className="text-sm font-normal text-muted-foreground ml-2">
                                    (Relevant medical history, diagnosis, allergies)
                                </span>
                            </Label>
                            <Textarea
                                id="background"
                                {...register('background')}
                                disabled={isSubmitting}
                                rows={3}
                                placeholder="e.g., PMH: Hypertension, Type 2 Diabetes. Allergies: Penicillin (rash). Admitted 2 days ago with acute appendicitis."
                                className={errors.background ? 'border-red-500' : ''}
                            />
                            {errors.background && (
                                <p className="text-sm text-red-500">{errors.background.message}</p>
                            )}
                        </div>

                        {/* Assessment */}
                        <div className="space-y-2">
                            <Label htmlFor="assessment" className="text-base font-semibold">
                                A - Assessment *
                                <span className="text-sm font-normal text-muted-foreground ml-2">
                                    (Current assessment, vital signs trends, concerns)
                                </span>
                            </Label>
                            <Textarea
                                id="assessment"
                                {...register('assessment')}
                                disabled={isSubmitting}
                                rows={3}
                                placeholder="e.g., Vitals stable, afebrile. Surgical site clean, dry, intact. Tolerating regular diet. Pain 3/10. Early Warning Score: 0 (Green). No concerns at this time."
                                className={errors.assessment ? 'border-red-500' : ''}
                            />
                            {errors.assessment && (
                                <p className="text-sm text-red-500">{errors.assessment.message}</p>
                            )}
                        </div>

                        {/* Recommendation */}
                        <div className="space-y-2">
                            <Label htmlFor="recommendation" className="text-base font-semibold">
                                R - Recommendation *
                                <span className="text-sm font-normal text-muted-foreground ml-2">
                                    (What needs to be done, follow-up required)
                                </span>
                            </Label>
                            <Textarea
                                id="recommendation"
                                {...register('recommendation')}
                                disabled={isSubmitting}
                                rows={3}
                                placeholder="e.g., Continue current medications. Monitor surgical site. Encourage ambulation. Discharge planning to begin tomorrow if remains stable."
                                className={errors.recommendation ? 'border-red-500' : ''}
                            />
                            {errors.recommendation && (
                                <p className="text-sm text-red-500">{errors.recommendation.message}</p>
                            )}
                        </div>
                    </div>

                    {/* Additional Information */}
                    <div className="space-y-4 border-t pt-4">
                        <div className="text-base font-semibold">Additional Information</div>

                        <div className="space-y-2">
                            <Label htmlFor="criticalInfo" className="flex items-center gap-2">
                                <AlertTriangle className="h-4 w-4 text-amber-600" />
                                Critical Information
                                <span className="text-sm font-normal text-muted-foreground">
                                    (Allergies, code status, isolation precautions)
                                </span>
                            </Label>
                            <Textarea
                                id="criticalInfo"
                                {...register('criticalInfo')}
                                disabled={isSubmitting}
                                rows={2}
                                placeholder="e.g., Allergy: Penicillin (rash). Code Status: Full Code. No isolation precautions."
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="pendingTasks">
                                Pending Tasks
                                <span className="text-sm font-normal text-muted-foreground ml-2">
                                    (Unfinished tasks to be completed)
                                </span>
                            </Label>
                            <Textarea
                                id="pendingTasks"
                                {...register('pendingTasks')}
                                disabled={isSubmitting}
                                rows={2}
                                placeholder="e.g., 6 PM medications due. Dressing change scheduled for 8 PM."
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="pendingOrders">
                                Pending Orders
                                <span className="text-sm font-normal text-muted-foreground ml-2">
                                    (New orders not yet executed)
                                </span>
                            </Label>
                            <Textarea
                                id="pendingOrders"
                                {...register('pendingOrders')}
                                disabled={isSubmitting}
                                rows={2}
                                placeholder="e.g., CBC ordered for tomorrow morning. PT/OT consult requested."
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="familyUpdates">
                                Family Communication
                                <span className="text-sm font-normal text-muted-foreground ml-2">
                                    (Family updates, concerns, contact info)
                                </span>
                            </Label>
                            <Textarea
                                id="familyUpdates"
                                {...register('familyUpdates')}
                                disabled={isSubmitting}
                                rows={2}
                                placeholder="e.g., Daughter called at 2 PM, updated on patient's progress. Requesting to speak with doctor tomorrow."
                            />
                        </div>
                    </div>

                    {/* Submit Button */}
                    <div className="flex gap-3 pt-4">
                        <Button
                            type="submit"
                            className="flex-1 bg-teal-600 hover:bg-teal-700"
                            size="lg"
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? (
                                <>
                                    <Clock className="mr-2 h-4 w-4 animate-spin" />
                                    Documenting...
                                </>
                            ) : (
                                <>
                                    <CheckCircle2 className="mr-2 h-4 w-4" />
                                    Document Handover
                                </>
                            )}
                        </Button>
                    </div>
                </form>
            </CardContent>
        </Card>
    )
}
