import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import {
    Users,
    Bed,
    Search,
    AlertTriangle,
    Shield,
    Heart,
    Activity,
    User,
    Clock,
    Filter
} from 'lucide-react'
import type { NurseAssignment, AcuityLevel, IsolationType, CodeStatus } from '@/types/nursing'

// Mock data - will be replaced with real API calls

import { useNavigate } from 'react-router-dom'
import { getMockBeds } from '@/services/mock/wardService'

interface PatientAssignmentBoardProps {
    nurseId?: string
    nurseName?: string
}

export function PatientAssignmentBoard({ nurseId, nurseName }: PatientAssignmentBoardProps) {
    const navigate = useNavigate()

    // Generate assignments from the shared Bed source of truth
    const [assignments] = useState<NurseAssignment[]>(() => {
        const beds = getMockBeds()
        const occupied = beds.filter(b => b.status === 'occupied').slice(0, 4) // Same filter as Dashboard

        return occupied.map((bed, index) => ({
            id: bed.id,
            nurseId: nurseId || 'nurse-1',
            nurseName: nurseName || 'Sarah Johnson',
            patientId: bed.patientId || `pat-${index}`,
            patientName: bed.patientName || 'Unknown',
            bedNumber: bed.number,
            wardId: bed.wardId,
            wardName: bed.wardName,
            shiftDate: new Date(),
            shiftType: 'day',
            acuityLevel: (index % 5 + 1) as AcuityLevel, // Randomize acuity 1-5
            codeStatus: index === 1 ? 'DNR' : 'Full Code',
            isolationPrecautions: index === 2 ? 'Contact' : 'None',
            assignedBy: 'admin-1',
            assignedAt: new Date(),
        }))
    })

    const [searchTerm, setSearchTerm] = useState('')
    const [filterAcuity, setFilterAcuity] = useState<AcuityLevel | 'all'>('all')

    const filteredAssignments = assignments.filter((assignment) => {
        const matchesSearch =
            assignment.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            assignment.bedNumber.toLowerCase().includes(searchTerm.toLowerCase())
        const matchesAcuity = filterAcuity === 'all' || assignment.acuityLevel === filterAcuity
        return matchesSearch && matchesAcuity
    })

    const getAcuityColor = (level: AcuityLevel): string => {
        switch (level) {
            case 1:
                return 'bg-green-100 text-green-800 border-green-300'
            case 2:
                return 'bg-blue-100 text-blue-800 border-blue-300'
            case 3:
                return 'bg-yellow-100 text-yellow-800 border-yellow-300'
            case 4:
                return 'bg-orange-100 text-orange-800 border-orange-300'
            case 5:
                return 'bg-red-100 text-red-800 border-red-300'
            default:
                return 'bg-gray-100 text-gray-800 border-gray-300'
        }
    }

    const getAcuityLabel = (level: AcuityLevel): string => {
        switch (level) {
            case 1:
                return 'Minimal'
            case 2:
                return 'Low'
            case 3:
                return 'Moderate'
            case 4:
                return 'High'
            case 5:
                return 'Critical'
            default:
                return 'Unknown'
        }
    }

    const getIsolationIcon = (type: IsolationType) => {
        if (type === 'None') return null
        return <Shield className="h-4 w-4 text-amber-600" />
    }

    const getCodeStatusColor = (status: CodeStatus): string => {
        if (status === 'Full Code') return 'text-green-700'
        return 'text-purple-700'
    }

    const totalPatients = filteredAssignments.length
    const averageAcuity =
        filteredAssignments.reduce((sum, a) => sum + a.acuityLevel, 0) / totalPatients || 0
    const highAcuityCount = filteredAssignments.filter((a) => a.acuityLevel >= 4).length
    const isolationCount = filteredAssignments.filter((a) => a.isolationPrecautions !== 'None').length

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Patient Assignment</h1>
                <p className="text-muted-foreground">
                    {nurseName ? `${nurseName}'s assigned patients` : 'Manage patient assignments'}
                </p>
            </div>

            {/* Summary Stats */}
            <div className="grid gap-4 md:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Patients</CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{totalPatients}</div>
                        <p className="text-xs text-muted-foreground">Currently assigned</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Average Acuity</CardTitle>
                        <Activity className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{averageAcuity.toFixed(1)}</div>
                        <p className="text-xs text-muted-foreground">Workload indicator</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">High Acuity</CardTitle>
                        <AlertTriangle className="h-4 w-4 text-orange-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-orange-600">{highAcuityCount}</div>
                        <p className="text-xs text-muted-foreground">Level 4-5 patients</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Isolation</CardTitle>
                        <Shield className="h-4 w-4 text-amber-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-amber-600">{isolationCount}</div>
                        <p className="text-xs text-muted-foreground">Precautions required</p>
                    </CardContent>
                </Card>
            </div>

            {/* Search and Filters */}
            <Card>
                <CardHeader>
                    <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
                        <div>
                            <CardTitle>My Patients</CardTitle>
                            <CardDescription>View and manage your assigned patients</CardDescription>
                        </div>
                        <div className="flex gap-2 w-full sm:w-auto">
                            <div className="relative flex-1 sm:flex-initial">
                                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                                <Input
                                    placeholder="Search patients..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="pl-8 w-full sm:w-[250px]"
                                />
                            </div>
                            <Button variant="outline" size="icon">
                                <Filter className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    {/* Acuity Filter Tabs */}
                    <div className="flex gap-2 mb-4 flex-wrap">
                        <Button
                            variant={filterAcuity === 'all' ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => setFilterAcuity('all')}
                        >
                            All
                        </Button>
                        {[1, 2, 3, 4, 5].map((level) => (
                            <Button
                                key={level}
                                variant={filterAcuity === level ? 'default' : 'outline'}
                                size="sm"
                                onClick={() => setFilterAcuity(level as AcuityLevel)}
                                className={filterAcuity === level ? getAcuityColor(level as AcuityLevel) : ''}
                            >
                                Level {level}
                            </Button>
                        ))}
                    </div>

                    {/* Patient Cards */}
                    <div className="space-y-3">
                        {filteredAssignments.length === 0 ? (
                            <div className="text-center py-12 text-muted-foreground">
                                <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                                <p>No patients found</p>
                            </div>
                        ) : (
                            filteredAssignments.map((assignment) => (
                                <Card
                                    key={assignment.id}
                                    className="hover:shadow-md transition-shadow cursor-pointer border-l-4"
                                    style={{
                                        borderLeftColor:
                                            assignment.acuityLevel >= 4
                                                ? '#f97316'
                                                : assignment.acuityLevel === 3
                                                    ? '#eab308'
                                                    : '#3b82f6',
                                    }}
                                >
                                    <CardContent className="p-4">
                                        <div className="flex items-start justify-between gap-4">
                                            {/* Patient Info */}
                                            <div className="flex items-start gap-4 flex-1">
                                                {/* Bed Number Badge */}
                                                <div className="flex-shrink-0">
                                                    <div className="h-14 w-14 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex flex-col items-center justify-center">
                                                        <Bed className="h-5 w-5 text-blue-600 mb-1" />
                                                        <span className="text-xs font-bold text-blue-700">
                                                            {assignment.bedNumber}
                                                        </span>
                                                    </div>
                                                </div>

                                                {/* Patient Details */}
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center gap-2 mb-2">
                                                        <h3 className="font-semibold text-lg">{assignment.patientName}</h3>
                                                        {getIsolationIcon(assignment.isolationPrecautions)}
                                                    </div>

                                                    <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                                                        <div className="flex items-center gap-2 text-muted-foreground">
                                                            <User className="h-3 w-3" />
                                                            <span>ID: {assignment.patientId}</span>
                                                        </div>
                                                        <div className="flex items-center gap-2 text-muted-foreground">
                                                            <Clock className="h-3 w-3" />
                                                            <span>Admitted: 2 days ago</span>
                                                        </div>
                                                        <div className="flex items-center gap-2">
                                                            <Heart className={`h-3 w-3 ${getCodeStatusColor(assignment.codeStatus)}`} />
                                                            <span className={getCodeStatusColor(assignment.codeStatus)}>
                                                                {assignment.codeStatus}
                                                            </span>
                                                        </div>
                                                        {assignment.isolationPrecautions !== 'None' && (
                                                            <div className="flex items-center gap-2">
                                                                <Shield className="h-3 w-3 text-amber-600" />
                                                                <span className="text-amber-700 font-medium">
                                                                    {assignment.isolationPrecautions} Precautions
                                                                </span>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Acuity Badge */}
                                            <div className="flex-shrink-0">
                                                <Badge
                                                    variant="outline"
                                                    className={`${getAcuityColor(assignment.acuityLevel)} px-3 py-2 font-semibold border-2`}
                                                >
                                                    <div className="text-center">
                                                        <div className="text-2xl font-bold">{assignment.acuityLevel}</div>
                                                        <div className="text-xs">{getAcuityLabel(assignment.acuityLevel)}</div>
                                                    </div>
                                                </Badge>
                                            </div>
                                        </div>

                                        {/* Action Buttons */}
                                        <div className="flex gap-2 mt-4 pt-4 border-t">
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                className="flex-1"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    navigate(`/emr/${assignment.patientId}`)
                                                }}
                                            >
                                                View Chart
                                            </Button>
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                className="flex-1"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    // Navigate to tasks page, ideally we'd pass the patient ID via state or URL
                                                    navigate('/nurse/tasks', { state: { defaultPatientId: assignment.patientId, tab: 'vitals' } })
                                                }}
                                            >
                                                Record Vitals
                                            </Button>
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                className="flex-1"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    navigate('/nurse/tasks', { state: { defaultPatientId: assignment.patientId, tab: 'medications' } })
                                                }}
                                            >
                                                Medications
                                            </Button>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))
                        )}
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
