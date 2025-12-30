import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import {
    Users,
    Bed,
    UserCheck,
    Search,
    AlertTriangle,
    CheckCircle2,
    Shield,
    Sparkles,
    TrendingUp,
    Award,
    Clock,
} from 'lucide-react'
import toast from 'react-hot-toast'
import type { AcuityLevel, IsolationType, CodeStatus } from '@/types/nursing'
import type { PatientAssignmentRequirements, NurseAssignmentProfile } from '@/types/nurseAssignment'
import { IntelligentAssignmentDialog, mockNurses as intelligentMockNurses } from './IntelligentAssignmentDialog'
import { WardBedMap } from './WardBedMap'

// Mock data for patients in ward
interface WardPatient {
    id: string
    name: string
    bedNumber: string
    wardId: string
    wardName: string
    acuityLevel: AcuityLevel
    codeStatus: CodeStatus
    isolationPrecautions: IsolationType
    diagnosis: string
    admittedAt: Date
    assignedNurseId?: string
    assignedNurseName?: string
}

const mockPatients: WardPatient[] = [
    {
        id: 'pat-1',
        name: 'John Doe',
        bedNumber: 'A-101',
        wardId: 'ward-1',
        wardName: 'General Ward A',
        acuityLevel: 3,
        codeStatus: 'Full Code',
        isolationPrecautions: 'None',
        diagnosis: 'Post-op appendectomy',
        admittedAt: new Date(Date.now() - 172800000),
        assignedNurseId: 'nurse-1',
        assignedNurseName: 'Sarah Johnson',
    },
    {
        id: 'pat-2',
        name: 'Mary Smith',
        bedNumber: 'A-102',
        wardId: 'ward-1',
        wardName: 'General Ward A',
        acuityLevel: 4,
        codeStatus: 'DNR',
        isolationPrecautions: 'Contact',
        diagnosis: 'Pneumonia',
        admittedAt: new Date(Date.now() - 86400000),
        assignedNurseId: 'nurse-1',
        assignedNurseName: 'Sarah Johnson',
    },
    {
        id: 'pat-3',
        name: 'Robert Johnson',
        bedNumber: 'A-103',
        wardId: 'ward-1',
        wardName: 'General Ward A',
        acuityLevel: 2,
        codeStatus: 'Full Code',
        isolationPrecautions: 'None',
        diagnosis: 'Diabetes management',
        admittedAt: new Date(Date.now() - 43200000),
        assignedNurseId: 'nurse-2',
        assignedNurseName: 'Michael Chen',
    },
    {
        id: 'pat-4',
        name: 'Emily Davis',
        bedNumber: 'A-104',
        wardId: 'ward-1',
        wardName: 'General Ward A',
        acuityLevel: 5,
        codeStatus: 'Full Code',
        isolationPrecautions: 'Airborne',
        diagnosis: 'Sepsis',
        admittedAt: new Date(Date.now() - 21600000),
    },
    {
        id: 'pat-5',
        name: 'James Wilson',
        bedNumber: 'A-105',
        wardId: 'ward-1',
        wardName: 'General Ward A',
        acuityLevel: 1,
        codeStatus: 'Full Code',
        isolationPrecautions: 'None',
        diagnosis: 'Observation',
        admittedAt: new Date(Date.now() - 10800000),
    },
]

export function ChargeNurseAssignmentManager() {
    const [patients, setPatients] = useState<WardPatient[]>(mockPatients)
    const [nurses] = useState<NurseAssignmentProfile[]>(intelligentMockNurses)
    const [selectedPatient, setSelectedPatient] = useState<WardPatient | null>(null)
    const [showAssignmentDialog, setShowAssignmentDialog] = useState(false)
    const [searchTerm, setSearchTerm] = useState('')
    const [filterAssignment, setFilterAssignment] = useState<'all' | 'assigned' | 'unassigned'>('all')

    const filteredPatients = patients.filter((patient) => {
        const matchesSearch =
            patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            patient.bedNumber.toLowerCase().includes(searchTerm.toLowerCase())

        const matchesFilter =
            filterAssignment === 'all' ||
            (filterAssignment === 'assigned' && patient.assignedNurseId) ||
            (filterAssignment === 'unassigned' && !patient.assignedNurseId)

        return matchesSearch && matchesFilter
    })

    const unassignedCount = patients.filter(p => !p.assignedNurseId).length
    const assignedCount = patients.filter(p => p.assignedNurseId).length

    const handleOpenAssignment = (patient: WardPatient) => {
        setSelectedPatient(patient)
        setShowAssignmentDialog(true)
    }

    const handleAssign = (nurseId: string, isOverride: boolean, overrideReason?: string) => {
        if (!selectedPatient) return

        const nurse = nurses.find(n => n.id === nurseId)
        if (!nurse) return

        // Update patient assignment
        setPatients(patients.map(p =>
            p.id === selectedPatient.id
                ? { ...p, assignedNurseId: nurse.id, assignedNurseName: nurse.name }
                : p
        ))

        if (isOverride) {
            toast.success(`${selectedPatient.name} assigned to ${nurse.name} (Override: ${overrideReason})`, {
                duration: 5000,
            })
        } else {
            toast.success(`${selectedPatient.name} assigned to ${nurse.name}`)
        }

        setShowAssignmentDialog(false)
        setSelectedPatient(null)
    }

    const handleUnassign = (patient: WardPatient) => {
        setPatients(patients.map(p =>
            p.id === patient.id
                ? { ...p, assignedNurseId: undefined, assignedNurseName: undefined }
                : p
        ))
        toast.success(`${patient.name} unassigned`)
    }

    const getAcuityColor = (level: AcuityLevel): string => {
        switch (level) {
            case 1: return 'bg-green-100 text-green-800 border-green-300'
            case 2: return 'bg-blue-100 text-blue-800 border-blue-300'
            case 3: return 'bg-yellow-100 text-yellow-800 border-yellow-300'
            case 4: return 'bg-orange-100 text-orange-800 border-orange-300'
            case 5: return 'bg-red-100 text-red-800 border-red-300'
        }
    }

    const getWorkloadColor = (percentage: number): string => {
        if (percentage >= 85) return 'text-red-600'
        if (percentage >= 70) return 'text-orange-600'
        if (percentage >= 50) return 'text-yellow-600'
        return 'text-green-600'
    }

    const getWorkloadBarColor = (percentage: number): string => {
        if (percentage >= 85) return 'bg-red-500'
        if (percentage >= 70) return 'bg-orange-500'
        if (percentage >= 50) return 'bg-yellow-500'
        return 'bg-green-500'
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
                    <Sparkles className="h-8 w-8 text-teal-600" />
                    Smart Patient Assignment
                </h1>
                <p className="text-muted-foreground mt-1">
                    AI-powered recommendations help you assign the right nurse to each patient
                </p>
            </div>

            {/* Summary Stats */}
            <div className="grid gap-4 md:grid-cols-4">
                <Card className="border-l-4 border-l-blue-500">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Patients</CardTitle>
                        <Bed className="h-4 w-4 text-blue-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold text-blue-600">{patients.length}</div>
                        <p className="text-xs text-muted-foreground mt-1">In ward</p>
                    </CardContent>
                </Card>

                <Card className="border-l-4 border-l-green-500">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Assigned</CardTitle>
                        <CheckCircle2 className="h-4 w-4 text-green-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold text-green-600">{assignedCount}</div>
                        <p className="text-xs text-muted-foreground mt-1">Have nurses</p>
                    </CardContent>
                </Card>

                <Card className="border-l-4 border-l-orange-500">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Need Assignment</CardTitle>
                        <AlertTriangle className="h-4 w-4 text-orange-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold text-orange-600">{unassignedCount}</div>
                        <p className="text-xs text-muted-foreground mt-1">Waiting for nurse</p>
                    </CardContent>
                </Card>

                <Card className="border-l-4 border-l-teal-500">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Nurses on Duty</CardTitle>
                        <Users className="h-4 w-4 text-teal-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold text-teal-600">{nurses.length}</div>
                        <p className="text-xs text-muted-foreground mt-1">Available now</p>
                    </CardContent>
                </Card>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
                {/* Nurse Workload Panel - SIMPLIFIED */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-lg">
                            <UserCheck className="h-5 w-5 text-teal-600" />
                            Nurses & Their Workload
                        </CardTitle>
                        <CardDescription>See who can take more patients</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        {nurses.map((nurse) => (
                            <div
                                key={nurse.id}
                                className="p-4 border-2 rounded-lg hover:shadow-lg transition-all hover:border-teal-300"
                            >
                                <div className="flex items-center justify-between mb-3">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2">
                                            <h3 className="font-bold text-lg">{nurse.name}</h3>
                                            <Badge variant="outline" className="capitalize">
                                                <Award className="h-3 w-3 mr-1" />
                                                {nurse.competencies.experienceLevel}
                                            </Badge>
                                        </div>
                                        <div className="flex items-center gap-3 mt-1 text-sm text-muted-foreground">
                                            <span className="flex items-center gap-1">
                                                <Clock className="h-3 w-3" />
                                                {nurse.shift.shiftType} shift
                                            </span>
                                            <span>•</span>
                                            <span>{nurse.shift.hoursWorked}/{nurse.shift.totalShiftHours}h worked</span>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-2xl font-bold">{nurse.workload.currentPatientCount}</div>
                                        <div className="text-xs text-muted-foreground">patients</div>
                                    </div>
                                </div>

                                {/* Simple Workload Bar */}
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="font-medium">Capacity:</span>
                                        <span className={`font-bold ${getWorkloadColor(nurse.workload.workloadPercentage)}`}>
                                            {nurse.workload.workloadPercentage}%
                                        </span>
                                    </div>
                                    <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-full h-3">
                                        <div
                                            className={`h-3 rounded-full transition-all ${getWorkloadBarColor(nurse.workload.workloadPercentage)}`}
                                            style={{ width: `${nurse.workload.workloadPercentage}%` }}
                                        />
                                    </div>
                                    <div className="flex items-center justify-between text-xs">
                                        <span className="text-muted-foreground">
                                            {nurse.workload.currentPatientCount}/{nurse.workload.maxPatientCapacity} patients
                                        </span>
                                        {nurse.workload.canTakeMore ? (
                                            <span className="text-green-600 font-semibold flex items-center gap-1">
                                                <CheckCircle2 className="h-3 w-3" />
                                                Can take {nurse.workload.availableCapacity} more
                                            </span>
                                        ) : (
                                            <span className="text-red-600 font-semibold flex items-center gap-1">
                                                <AlertTriangle className="h-3 w-3" />
                                                At capacity
                                            </span>
                                        )}
                                    </div>
                                </div>

                                {/* Certifications */}
                                {nurse.competencies.certifications.length > 0 && (
                                    <div className="mt-3 flex flex-wrap gap-1">
                                        {nurse.competencies.certifications.slice(0, 4).map((cert) => (
                                            <Badge key={cert} variant="secondary" className="text-xs">
                                                {cert}
                                            </Badge>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ))}
                    </CardContent>
                </Card>

                {/* Patient List Panel - SIMPLIFIED */}
                <Card>
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <div>
                                <CardTitle className="flex items-center gap-2 text-lg">
                                    <Bed className="h-5 w-5 text-blue-600" />
                                    Patients Needing Assignment
                                </CardTitle>
                                <CardDescription>Click "Assign" to get AI recommendations</CardDescription>
                            </div>
                            <div className="flex gap-2">
                                <Button
                                    variant={filterAssignment === 'all' ? 'default' : 'outline'}
                                    size="sm"
                                    onClick={() => setFilterAssignment('all')}
                                >
                                    All ({patients.length})
                                </Button>
                                <Button
                                    variant={filterAssignment === 'unassigned' ? 'default' : 'outline'}
                                    size="sm"
                                    onClick={() => setFilterAssignment('unassigned')}
                                    className={unassignedCount > 0 ? 'bg-orange-600 hover:bg-orange-700' : ''}
                                >
                                    Unassigned ({unassignedCount})
                                </Button>
                            </div>
                        </div>
                        <div className="relative mt-4">
                            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search by name or bed number..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-10 h-11"
                            />
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-3 max-h-[600px] overflow-y-auto">
                        {filteredPatients.length === 0 ? (
                            <div className="text-center py-12 text-muted-foreground">
                                <Bed className="h-12 w-12 mx-auto mb-3 opacity-50" />
                                <p>No patients found</p>
                            </div>
                        ) : (
                            filteredPatients.map((patient) => (
                                <div
                                    key={patient.id}
                                    className={`p-4 border-2 rounded-lg transition-all ${patient.assignedNurseId
                                        ? 'border-green-200 bg-green-50/50 dark:bg-green-900/10'
                                        : 'border-orange-200 bg-orange-50/50 dark:bg-orange-900/10 hover:shadow-lg'
                                        }`}
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="flex items-start gap-3 flex-1">
                                            <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white font-bold shadow-md">
                                                {patient.bedNumber.split('-')[1]}
                                            </div>
                                            <div className="flex-1">
                                                <h4 className="font-bold text-base">{patient.name}</h4>
                                                <p className="text-sm text-muted-foreground">{patient.diagnosis}</p>
                                                <div className="flex items-center gap-2 mt-2 flex-wrap">
                                                    <Badge variant="outline" className={`${getAcuityColor(patient.acuityLevel)} font-semibold border-2`}>
                                                        Level {patient.acuityLevel}
                                                    </Badge>
                                                    <Badge variant="outline" className="text-xs">
                                                        {patient.bedNumber}
                                                    </Badge>
                                                    {patient.isolationPrecautions !== 'None' && (
                                                        <Badge variant="outline" className="text-xs bg-amber-100 text-amber-800 border-amber-300">
                                                            <Shield className="h-3 w-3 mr-1" />
                                                            {patient.isolationPrecautions}
                                                        </Badge>
                                                    )}
                                                </div>
                                                {patient.assignedNurseName && (
                                                    <div className="mt-2 flex items-center gap-2 text-sm">
                                                        <CheckCircle2 className="h-4 w-4 text-green-600" />
                                                        <span className="font-semibold text-green-700">
                                                            Assigned to {patient.assignedNurseName}
                                                        </span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                        <div className="flex flex-col gap-2">
                                            {!patient.assignedNurseId ? (
                                                <Button
                                                    onClick={() => handleOpenAssignment(patient)}
                                                    className="bg-teal-600 hover:bg-teal-700"
                                                    size="sm"
                                                >
                                                    <Sparkles className="h-4 w-4 mr-2" />
                                                    Assign
                                                </Button>
                                            ) : (
                                                <Button
                                                    onClick={() => handleUnassign(patient)}
                                                    variant="outline"
                                                    size="sm"
                                                    className="text-red-600 hover:text-red-700 hover:border-red-600"
                                                >
                                                    Unassign
                                                </Button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </CardContent>
                </Card>
            </div>

            {/* Intelligent Assignment Dialog */}
            {selectedPatient && showAssignmentDialog && (
                <IntelligentAssignmentDialog
                    patient={{
                        patientId: selectedPatient.id,
                        patientName: selectedPatient.name,
                        bedNumber: selectedPatient.bedNumber,
                        acuityLevel: selectedPatient.acuityLevel,
                        diagnosis: selectedPatient.diagnosis,
                        isolationPrecautions: selectedPatient.isolationPrecautions,
                        codeStatus: selectedPatient.codeStatus,
                        requiresICUCert: selectedPatient.acuityLevel >= 4,
                        requiresCriticalCare: selectedPatient.acuityLevel >= 4,
                    }}
                    nurses={nurses}
                    onAssign={handleAssign}
                    onClose={() => {
                        setShowAssignmentDialog(false)
                        setSelectedPatient(null)
                    }}
                />
            )}
        </div>
    )
}
