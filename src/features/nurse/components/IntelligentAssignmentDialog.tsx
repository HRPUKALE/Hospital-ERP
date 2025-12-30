import { useState, useMemo } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import {
    Star,
    AlertTriangle,
    CheckCircle2,
    XCircle,
    Award,
    Clock,
    Sparkles,
    ChevronDown,
    ChevronUp,
    Users,
} from 'lucide-react'
import toast from 'react-hot-toast'
import type { AcuityLevel, IsolationType, CodeStatus } from '@/types/nursing'
import type {
    NurseAssignmentProfile,
    PatientAssignmentRequirements,
    AssignmentRecommendation,
} from '@/types/nurseAssignment'
import { getTopRecommendations, getAllRecommendations } from '@/lib/utils/assignmentAlgorithm'

// Mock data
const mockNurses: NurseAssignmentProfile[] = [
    {
        id: 'nurse-1',
        name: 'Sarah Johnson',
        employeeId: 'NUR001',
        email: 'sarah.j@hospital.com',
        shift: { shiftType: 'day', shiftStart: '07:00', shiftEnd: '15:00', hoursWorked: 5, totalShiftHours: 8 },
        workload: { currentPatientCount: 2, maxPatientCapacity: 5, totalAcuityScore: 7, maxAcuityCapacity: 12, workloadPercentage: 45, canTakeMore: true, isOverloaded: false, availableCapacity: 3 },
        competencies: { experienceLevel: 'expert', yearsOfExperience: 12, certifications: ['ICU', 'ACLS', 'PALS', 'CCRN'], specializations: ['Critical Care', 'Emergency'], languages: ['English', 'Spanish'], specialSkills: { ventilatorManagement: true, ivTherapy: true, woundCare: true, criticalCare: true } },
        status: { isOnDuty: true, isOnBreak: false, isAvailable: true, currentLocation: 'Ward A' },
        currentAssignments: [
            { patientId: 'p1', patientName: 'John Doe', bedNumber: 'A-101', acuityLevel: 3, assignedAt: new Date() },
            { patientId: 'p2', patientName: 'Mary Smith', bedNumber: 'A-102', acuityLevel: 4, assignedAt: new Date() },
        ],
        hasCaredForPatient: true,
        lastCaredForPatient: new Date(Date.now() - 86400000),
    },
    {
        id: 'nurse-2',
        name: 'Michael Chen',
        employeeId: 'NUR002',
        email: 'michael.c@hospital.com',
        shift: { shiftType: 'day', shiftStart: '07:00', shiftEnd: '15:00', hoursWorked: 6, totalShiftHours: 8 },
        workload: { currentPatientCount: 3, maxPatientCapacity: 5, totalAcuityScore: 7, maxAcuityCapacity: 10, workloadPercentage: 68, canTakeMore: true, isOverloaded: false, availableCapacity: 2 },
        competencies: { experienceLevel: 'competent', yearsOfExperience: 5, certifications: ['BLS', 'ACLS'], specializations: ['General Ward'], languages: ['English', 'Mandarin'], specialSkills: { ivTherapy: true, woundCare: true } },
        status: { isOnDuty: true, isOnBreak: false, isAvailable: true, currentLocation: 'Ward A' },
        currentAssignments: [
            { patientId: 'p3', patientName: 'Robert Johnson', bedNumber: 'A-103', acuityLevel: 2, assignedAt: new Date() },
            { patientId: 'p4', patientName: 'Lisa Brown', bedNumber: 'B-201', acuityLevel: 3, assignedAt: new Date() },
            { patientId: 'p5', patientName: 'David Wilson', bedNumber: 'B-202', acuityLevel: 2, assignedAt: new Date() },
        ],
    },
    {
        id: 'nurse-3',
        name: 'Emily Rodriguez',
        employeeId: 'NUR003',
        email: 'emily.r@hospital.com',
        shift: { shiftType: 'day', shiftStart: '07:00', shiftEnd: '15:00', hoursWorked: 4, totalShiftHours: 8 },
        workload: { currentPatientCount: 0, maxPatientCapacity: 5, totalAcuityScore: 0, maxAcuityCapacity: 12, workloadPercentage: 0, canTakeMore: true, isOverloaded: false, availableCapacity: 5 },
        competencies: { experienceLevel: 'proficient', yearsOfExperience: 8, certifications: ['ICU', 'ACLS', 'BLS'], specializations: ['ICU', 'Critical Care'], languages: ['English'], specialSkills: { ventilatorManagement: true, criticalCare: true, ivTherapy: true } },
        status: { isOnDuty: true, isOnBreak: false, isAvailable: true, currentLocation: 'Ward A' },
        currentAssignments: [],
    },
    {
        id: 'nurse-4',
        name: 'David Kim',
        employeeId: 'NUR004',
        email: 'david.k@hospital.com',
        shift: { shiftType: 'day', shiftStart: '07:00', shiftEnd: '15:00', hoursWorked: 7, totalShiftHours: 8 },
        workload: { currentPatientCount: 4, maxPatientCapacity: 4, totalAcuityScore: 10, maxAcuityCapacity: 8, workloadPercentage: 85, canTakeMore: false, isOverloaded: false, availableCapacity: 0 },
        competencies: { experienceLevel: 'advanced-beginner', yearsOfExperience: 2, certifications: ['BLS'], specializations: ['General Ward'], languages: ['English', 'Korean'], specialSkills: { ivTherapy: true } },
        status: { isOnDuty: true, isOnBreak: false, isAvailable: true, currentLocation: 'Ward B' },
        currentAssignments: [
            { patientId: 'p6', patientName: 'Patient 6', bedNumber: 'B-203', acuityLevel: 2, assignedAt: new Date() },
            { patientId: 'p7', patientName: 'Patient 7', bedNumber: 'B-204', acuityLevel: 3, assignedAt: new Date() },
            { patientId: 'p8', patientName: 'Patient 8', bedNumber: 'B-205', acuityLevel: 3, assignedAt: new Date() },
            { patientId: 'p9', patientName: 'Patient 9', bedNumber: 'B-206', acuityLevel: 2, assignedAt: new Date() },
        ],
    },
]

interface IntelligentAssignmentDialogProps {
    patient: PatientAssignmentRequirements
    nurses: NurseAssignmentProfile[]
    onAssign: (nurseId: string, isOverride: boolean, overrideReason?: string) => void
    onClose: () => void
}

function IntelligentAssignmentDialog({ patient, nurses, onAssign, onClose }: IntelligentAssignmentDialogProps) {
    const [showAllNurses, setShowAllNurses] = useState(false)
    const [selectedNurseId, setSelectedNurseId] = useState<string | null>(null)
    const [showOverrideDialog, setShowOverrideDialog] = useState(false)
    const [overrideReason, setOverrideReason] = useState('')

    const topRecommendations = useMemo(() => getTopRecommendations(nurses, patient, 3), [nurses, patient])
    const allRecommendations = useMemo(() => getAllRecommendations(nurses, patient), [nurses, patient])

    const handleAssign = (nurseId: string, recommendation: AssignmentRecommendation) => {
        if (recommendation.requiresOverride) {
            setSelectedNurseId(nurseId)
            setShowOverrideDialog(true)
        } else {
            onAssign(nurseId, false)
        }
    }

    const handleOverrideConfirm = () => {
        if (selectedNurseId && overrideReason.trim()) {
            onAssign(selectedNurseId, true, overrideReason)
            setShowOverrideDialog(false)
            setOverrideReason('')
        } else {
            toast.error('Please provide a reason for override')
        }
    }

    const getRecommendationBadge = (level: AssignmentRecommendation['recommendationLevel']) => {
        const badges = {
            'excellent': { color: 'bg-green-100 text-green-800 border-green-300', label: '⭐ Best' },
            'good': { color: 'bg-blue-100 text-blue-800 border-blue-300', label: '✅ Good' },
            'acceptable': { color: 'bg-yellow-100 text-yellow-800 border-yellow-300', label: '⚠️ OK' },
            'poor': { color: 'bg-orange-100 text-orange-800 border-orange-300', label: '⚠️ Poor' },
            'not-recommended': { color: 'bg-red-100 text-red-800 border-red-300', label: '⛔ Not Recommended' },
        }
        const badge = badges[level]
        return <Badge variant="outline" className={`${badge.color} font-semibold border-2 text-sm px-2 py-0.5`}>{badge.label}</Badge>
    }

    return (
        <>
            <Dialog open={true} onOpenChange={onClose}>
                <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2 text-xl">
                            <Sparkles className="h-5 w-5 text-teal-600" />
                            Who Should Take This Patient?
                        </DialogTitle>
                        <DialogDescription>
                            <div className="mt-2 p-3 bg-slate-50 dark:bg-slate-900 rounded-lg border">
                                <p className="font-bold text-base text-foreground">{patient.patientName}</p>
                                <div className="flex flex-wrap gap-2 mt-1.5">
                                    <Badge variant="outline" className="text-sm">🛏️ {patient.bedNumber}</Badge>
                                    <Badge variant="outline" className={`text-sm ${patient.acuityLevel >= 4 ? 'bg-red-100 text-red-800 border-red-300' :
                                            patient.acuityLevel === 3 ? 'bg-yellow-100 text-yellow-800 border-yellow-300' :
                                                'bg-green-100 text-green-800 border-green-300'
                                        }`}>
                                        🚨 Level {patient.acuityLevel}
                                    </Badge>
                                    <Badge variant="outline" className="text-sm">🏥 {patient.diagnosis}</Badge>
                                </div>
                            </div>
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-3 mt-3">
                        <h3 className="text-lg font-bold flex items-center gap-2">
                            <Sparkles className="h-5 w-5 text-teal-600" />
                            AI Suggests (Best First):
                        </h3>
                        <div className="space-y-3">
                            {topRecommendations.map((rec, index) => {
                                const nurse = nurses.find(n => n.id === rec.nurseId)!
                                return (
                                    <Card
                                        key={rec.nurseId}
                                        className={`border-2 ${index === 0 ? 'border-teal-500 bg-teal-50/30 dark:bg-teal-900/10' :
                                                index === 1 ? 'border-blue-400 bg-blue-50/20 dark:bg-blue-900/5' :
                                                    'border-slate-300'
                                            }`}
                                    >
                                        <CardHeader className="pb-2">
                                            <div className="flex items-center justify-between gap-3">
                                                <div className="flex items-center gap-2 flex-1">
                                                    {index === 0 && <span className="text-xl">⭐</span>}
                                                    <div>
                                                        <div className="flex items-center gap-2">
                                                            <CardTitle className="text-base">#{index + 1} {rec.nurseName}</CardTitle>
                                                            {getRecommendationBadge(rec.recommendationLevel)}
                                                        </div>
                                                        <div className="flex items-center gap-2 mt-0.5 text-xs text-muted-foreground">
                                                            <span className="capitalize">{nurse.competencies.experienceLevel}</span>
                                                            <span>•</span>
                                                            <span>{nurse.shift.hoursWorked}/{nurse.shift.totalShiftHours}h</span>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="text-center bg-white dark:bg-slate-800 px-3 py-1.5 rounded-lg border-2 border-teal-500">
                                                    <div className="text-2xl font-bold text-teal-600">{rec.totalScore}</div>
                                                    <div className="text-xs text-muted-foreground">/100</div>
                                                </div>
                                            </div>
                                        </CardHeader>
                                        <CardContent className="space-y-2 pt-0">
                                            {/* Compact Workload */}
                                            <div className="bg-white dark:bg-slate-800 p-2 rounded border">
                                                <div className="flex items-center justify-between mb-1.5">
                                                    <span className="text-sm font-bold">📊 Workload:</span>
                                                    <span className="text-lg font-bold">{nurse.workload.currentPatientCount}<span className="text-sm text-muted-foreground">/{nurse.workload.maxPatientCapacity}</span></span>
                                                </div>
                                                <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-6 overflow-hidden">
                                                    <div
                                                        className={`h-6 rounded-full flex items-center justify-center text-white font-bold text-xs ${nurse.workload.workloadPercentage >= 85 ? 'bg-red-500' :
                                                                nurse.workload.workloadPercentage >= 70 ? 'bg-orange-500' :
                                                                    nurse.workload.workloadPercentage >= 50 ? 'bg-yellow-500' :
                                                                        'bg-green-500'
                                                            }`}
                                                        style={{ width: `${Math.max(nurse.workload.workloadPercentage, 12)}%` }}
                                                    >
                                                        {nurse.workload.workloadPercentage}%
                                                    </div>
                                                </div>
                                                <div className="flex justify-end mt-1">
                                                    {nurse.workload.canTakeMore ? (
                                                        <span className="text-xs font-bold text-green-600">
                                                            ✅ Can take {nurse.workload.availableCapacity} more
                                                        </span>
                                                    ) : (
                                                        <span className="text-xs font-bold text-red-600">⛔ At capacity</span>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Compact Reasons */}
                                            {rec.positiveReasons.length > 0 && (
                                                <div className="bg-green-50 dark:bg-green-900/20 p-1.5 rounded border border-green-200">
                                                    <div className="text-xs font-bold text-green-700 dark:text-green-400 mb-0.5">✅ Why Good:</div>
                                                    <ul className="space-y-0.5 text-xs">
                                                        {rec.positiveReasons.slice(0, 3).map((reason, i) => (
                                                            <li key={i} className="flex gap-1"><span className="text-green-600">•</span><span>{reason}</span></li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            )}

                                            {rec.warnings.length > 0 && (
                                                <div className="bg-amber-50 dark:bg-amber-900/20 p-1.5 rounded border border-amber-200">
                                                    <div className="text-xs font-bold text-amber-700 dark:text-amber-400 mb-0.5">⚠️ Consider:</div>
                                                    <ul className="space-y-0.5 text-xs">
                                                        {rec.warnings.slice(0, 2).map((warning, i) => (
                                                            <li key={i} className="flex gap-1"><span className="text-amber-600">•</span><span>{warning}</span></li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            )}

                                            {rec.criticalIssues.length > 0 && (
                                                <div className="bg-red-50 dark:bg-red-900/20 p-1.5 rounded border border-red-200">
                                                    <div className="text-xs font-bold text-red-700 dark:text-red-400 mb-0.5">⛔ Problems:</div>
                                                    <ul className="space-y-0.5 text-xs">
                                                        {rec.criticalIssues.map((issue, i) => (
                                                            <li key={i} className="flex gap-1"><span className="text-red-600">•</span><span>{issue}</span></li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            )}

                                            <Button
                                                onClick={() => handleAssign(rec.nurseId, rec)}
                                                className={`w-full h-9 text-sm ${rec.requiresOverride ? 'bg-amber-600 hover:bg-amber-700' : 'bg-teal-600 hover:bg-teal-700'}`}
                                                disabled={!rec.canAssign && !rec.requiresOverride}
                                            >
                                                {rec.requiresOverride ? (
                                                    <><AlertTriangle className="mr-1.5 h-4 w-4" />Override & Assign</>
                                                ) : (
                                                    <><CheckCircle2 className="mr-1.5 h-4 w-4" />✅ Assign to {rec.nurseName}</>
                                                )}
                                            </Button>
                                        </CardContent>
                                    </Card>
                                )
                            })}
                        </div>

                        {/* Show All */}
                        <div className="border-t-2 pt-3">
                            <Button variant="outline" onClick={() => setShowAllNurses(!showAllNurses)} className="w-full h-10 text-sm">
                                {showAllNurses ? (
                                    <><ChevronUp className="mr-2 h-4 w-4" />Hide Others</>
                                ) : (
                                    <><ChevronDown className="mr-2 h-4 w-4" /><Users className="mr-2 h-4 w-4" />Show All {nurses.length} Nurses</>
                                )}
                            </Button>

                            {showAllNurses && (
                                <div className="mt-3 space-y-2">
                                    {allRecommendations.slice(3).map((rec) => {
                                        const nurse = nurses.find(n => n.id === rec.nurseId)!
                                        return (
                                            <Card key={rec.nurseId} className="border">
                                                <CardContent className="p-3">
                                                    <div className="flex items-center justify-between gap-3">
                                                        <div className="flex-1">
                                                            <div className="flex items-center gap-2 mb-1">
                                                                <span className="font-bold text-sm">{rec.nurseName}</span>
                                                                {getRecommendationBadge(rec.recommendationLevel)}
                                                            </div>
                                                            <div className="flex items-center gap-3 text-xs">
                                                                <span>{nurse.workload.currentPatientCount}/{nurse.workload.maxPatientCapacity} pts</span>
                                                                <span className={`font-bold ${nurse.workload.workloadPercentage >= 85 ? 'text-red-600' :
                                                                        nurse.workload.workloadPercentage >= 70 ? 'text-orange-600' : 'text-green-600'
                                                                    }`}>{nurse.workload.workloadPercentage}%</span>
                                                            </div>
                                                        </div>
                                                        <Button
                                                            size="sm"
                                                            variant={rec.requiresOverride ? 'outline' : 'default'}
                                                            onClick={() => handleAssign(rec.nurseId, rec)}
                                                            className="h-8"
                                                        >
                                                            {rec.requiresOverride ? 'Override' : 'Assign'}
                                                        </Button>
                                                    </div>
                                                </CardContent>
                                            </Card>
                                        )
                                    })}
                                </div>
                            )}
                        </div>
                    </div>
                </DialogContent>
            </Dialog>

            {/* Override Dialog */}
            <Dialog open={showOverrideDialog} onOpenChange={setShowOverrideDialog}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <AlertTriangle className="h-5 w-5 text-amber-600" />
                            Why Override?
                        </DialogTitle>
                        <DialogDescription>Explain why you're assigning anyway (for records)</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-3 mt-3">
                        <div>
                            <Label htmlFor="override-reason" className="text-sm font-semibold">Reason: *</Label>
                            <Textarea
                                id="override-reason"
                                value={overrideReason}
                                onChange={(e) => setOverrideReason(e.target.value)}
                                placeholder="Example: Patient requested this nurse..."
                                rows={3}
                                className="text-sm mt-1"
                            />
                        </div>
                        <div className="flex gap-2">
                            <Button onClick={handleOverrideConfirm} className="flex-1 h-10 bg-amber-600 hover:bg-amber-700" disabled={!overrideReason.trim()}>
                                ✅ Confirm
                            </Button>
                            <Button variant="outline" onClick={() => { setShowOverrideDialog(false); setOverrideReason('') }} className="flex-1 h-10">
                                Cancel
                            </Button>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </>
    )
}

export { IntelligentAssignmentDialog, mockNurses }
export type { PatientAssignmentRequirements }
