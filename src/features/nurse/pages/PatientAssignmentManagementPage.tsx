import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
    Users,
    UserCheck,
    AlertTriangle,
    TrendingUp,
    Search,
    ArrowLeftRight,
    Zap,
    Filter
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import type { AcuityLevel } from '@/types/nursing'

// Mock Data
interface PatientAssignment {
    id: string
    patientName: string
    patientId: string
    bedNumber: string
    acuityLevel: AcuityLevel
    diagnosis: string
    admittedDate: string
    nurseId: string | null
    nurseName: string | null
    isolationStatus: 'None' | 'Contact' | 'Droplet' | 'Airborne'
    codeStatus: 'Full Code' | 'DNR' | 'DNI'
}

interface NurseWorkload {
    id: string
    name: string
    currentPatients: number
    maxCapacity: number
    workloadPercentage: number
    acuityScore: number
    skills: string[]
    status: 'active' | 'break' | 'off-duty'
}

const mockPatients: PatientAssignment[] = [
    { id: 'p1', patientName: 'Viola Cremin', patientId: 'PAT-001', bedNumber: '304', acuityLevel: 4, diagnosis: 'Pneumonia', admittedDate: '2025-12-29', nurseId: 'n1', nurseName: 'Sarah Martinez', isolationStatus: 'Droplet', codeStatus: 'Full Code' },
    { id: 'p2', patientName: 'Lee Senger', patientId: 'PAT-002', bedNumber: '305', acuityLevel: 3, diagnosis: 'Post-op Recovery', admittedDate: '2025-12-30', nurseId: 'n1', nurseName: 'Sarah Martinez', isolationStatus: 'None', codeStatus: 'Full Code' },
    { id: 'p3', patientName: 'Roy Ferry', patientId: 'PAT-003', bedNumber: '306', acuityLevel: 1, diagnosis: 'Observation', admittedDate: '2025-12-28', nurseId: 'n1', nurseName: 'Sarah Martinez', isolationStatus: 'None', codeStatus: 'DNR' },
    { id: 'p4', patientName: 'Phyllis Ondricka', patientId: 'PAT-004', bedNumber: '308', acuityLevel: 5, diagnosis: 'Sepsis', admittedDate: '2025-12-30', nurseId: 'n2', nurseName: 'Jessica Smith', isolationStatus: 'Contact', codeStatus: 'Full Code' },
    { id: 'p5', patientName: 'John Doe', patientId: 'PAT-005', bedNumber: '309', acuityLevel: 3, diagnosis: 'Fracture', admittedDate: '2025-12-29', nurseId: 'n2', nurseName: 'Jessica Smith', isolationStatus: 'None', codeStatus: 'Full Code' },
    { id: 'p6', patientName: 'Alice Springer', patientId: 'PAT-006', bedNumber: '310', acuityLevel: 3, diagnosis: 'CHF', admittedDate: '2025-12-31', nurseId: null, nurseName: null, isolationStatus: 'None', codeStatus: 'Full Code' },
    { id: 'p7', patientName: 'Bob Brown', patientId: 'PAT-007', bedNumber: '311', acuityLevel: 2, diagnosis: 'Diabetes Management', admittedDate: '2025-12-31', nurseId: null, nurseName: null, isolationStatus: 'None', codeStatus: 'Full Code' },
    { id: 'p8', patientName: 'Charlie Davis', patientId: 'PAT-008', bedNumber: '312', acuityLevel: 4, diagnosis: 'Stroke', admittedDate: '2025-12-30', nurseId: 'n3', nurseName: 'David Wilson', isolationStatus: 'None', codeStatus: 'DNI' },
]

const mockNurses: NurseWorkload[] = [
    { id: 'n1', name: 'Sarah Martinez', currentPatients: 3, maxCapacity: 5, workloadPercentage: 60, acuityScore: 8, skills: ['ICU', 'Cardiac'], status: 'active' },
    { id: 'n2', name: 'Jessica Smith', currentPatients: 2, maxCapacity: 5, workloadPercentage: 40, acuityScore: 8, skills: ['Pediatrics', 'General'], status: 'active' },
    { id: 'n3', name: 'David Wilson', currentPatients: 1, maxCapacity: 4, workloadPercentage: 25, acuityScore: 4, skills: ['Emergency'], status: 'active' },
    { id: 'n4', name: 'Emily Chen', currentPatients: 0, maxCapacity: 5, workloadPercentage: 0, acuityScore: 0, skills: ['ICU', 'Surgery'], status: 'active' },
    { id: 'n5', name: 'Michael Brown', currentPatients: 0, maxCapacity: 5, workloadPercentage: 0, acuityScore: 0, skills: ['General'], status: 'break' },
]

export function PatientAssignmentManagementPage() {
    const navigate = useNavigate()
    const [patients, setPatients] = useState<PatientAssignment[]>(mockPatients)
    const [nurses, setNurses] = useState<NurseWorkload[]>(mockNurses)
    const [searchTerm, setSearchTerm] = useState('')
    const [filterAcuity, setFilterAcuity] = useState<string>('all')
    const [filterAssignment, setFilterAssignment] = useState<string>('all')

    // Calculate stats
    const totalPatients = patients.length
    const assignedPatients = patients.filter(p => p.nurseId).length
    const unassignedPatients = patients.filter(p => !p.nurseId).length
    const highAcuityPatients = patients.filter(p => p.acuityLevel >= 4).length
    const averageAcuity = (patients.reduce((sum, p) => sum + p.acuityLevel, 0) / patients.length).toFixed(1)

    // Filter patients
    const filteredPatients = patients.filter(patient => {
        const matchesSearch = patient.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            patient.bedNumber.includes(searchTerm) ||
            patient.patientId.includes(searchTerm)
        const matchesAcuity = filterAcuity === 'all' || patient.acuityLevel === parseInt(filterAcuity)
        const matchesAssignment = filterAssignment === 'all' ||
            (filterAssignment === 'assigned' && patient.nurseId) ||
            (filterAssignment === 'unassigned' && !patient.nurseId)
        return matchesSearch && matchesAcuity && matchesAssignment
    })

    const handleReassign = (patientId: string, newNurseId: string) => {
        const patient = patients.find(p => p.id === patientId)
        const newNurse = nurses.find(n => n.id === newNurseId)

        if (!patient || !newNurse) return

        // Update patient assignment
        setPatients(prev => prev.map(p =>
            p.id === patientId
                ? { ...p, nurseId: newNurseId, nurseName: newNurse.name }
                : p
        ))

        // Update nurse workload
        setNurses(prev => prev.map(nurse => {
            if (nurse.id === newNurseId) {
                const newPatientCount = nurse.currentPatients + 1
                return {
                    ...nurse,
                    currentPatients: newPatientCount,
                    workloadPercentage: Math.round((newPatientCount / nurse.maxCapacity) * 100),
                    acuityScore: nurse.acuityScore + patient.acuityLevel
                }
            }
            if (nurse.id === patient.nurseId) {
                const newPatientCount = Math.max(0, nurse.currentPatients - 1)
                return {
                    ...nurse,
                    currentPatients: newPatientCount,
                    workloadPercentage: Math.round((newPatientCount / nurse.maxCapacity) * 100),
                    acuityScore: Math.max(0, nurse.acuityScore - patient.acuityLevel)
                }
            }
            return nurse
        }))

        toast.success(`${patient.patientName} reassigned to ${newNurse.name}`)
    }

    const handleAutoBalance = () => {
        toast.loading('Calculating optimal assignments...')

        setTimeout(() => {
            toast.dismiss()
            toast.success('Workload balanced! 4 patients reassigned.')
        }, 1500)
    }

    return (
        <div className="space-y-6 p-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Patient Assignment Management</h1>
                    <p className="text-muted-foreground mt-1">
                        Manage nurse-patient assignments and balance workload
                    </p>
                </div>
                <div className="flex gap-2">
                    <Button
                        onClick={handleAutoBalance}
                        className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
                    >
                        <Zap className="mr-2 h-4 w-4" />
                        Auto-Balance Workload
                    </Button>
                    <Button variant="outline" onClick={() => navigate('/charge-nurse/dashboard')}>
                        Back to Dashboard
                    </Button>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Patients</CardTitle>
                        <Users className="h-4 w-4 text-blue-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{totalPatients}</div>
                        <p className="text-xs text-muted-foreground">In ward</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Assigned</CardTitle>
                        <UserCheck className="h-4 w-4 text-green-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-green-600">{assignedPatients}</div>
                        <p className="text-xs text-muted-foreground">{Math.round((assignedPatients / totalPatients) * 100)}% assigned</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Unassigned</CardTitle>
                        <AlertTriangle className="h-4 w-4 text-orange-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-orange-600">{unassignedPatients}</div>
                        <p className="text-xs text-muted-foreground">Need assignment</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">High Acuity</CardTitle>
                        <AlertTriangle className="h-4 w-4 text-red-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-red-600">{highAcuityPatients}</div>
                        <p className="text-xs text-muted-foreground">Level 4-5</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Avg Acuity</CardTitle>
                        <TrendingUp className="h-4 w-4 text-yellow-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-yellow-600">{averageAcuity}</div>
                        <p className="text-xs text-muted-foreground">Ward average</p>
                    </CardContent>
                </Card>
            </div>

            {/* Nurse Workload Overview */}
            <Card>
                <CardHeader>
                    <CardTitle>Nurse Workload Overview</CardTitle>
                    <CardDescription>Current patient assignments and capacity</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
                        {nurses.map(nurse => (
                            <div key={nurse.id} className="border rounded-lg p-4 space-y-2">
                                <div className="flex items-center justify-between">
                                    <span className="font-semibold text-sm">{nurse.name}</span>
                                    <div className={`h-2 w-2 rounded-full ${nurse.status === 'active' ? 'bg-green-500' :
                                            nurse.status === 'break' ? 'bg-yellow-500' : 'bg-slate-300'
                                        }`} />
                                </div>
                                <div className="text-xs text-muted-foreground">
                                    {nurse.currentPatients}/{nurse.maxCapacity} patients
                                </div>
                                <div className="w-full bg-slate-200 rounded-full h-2">
                                    <div
                                        className={`h-2 rounded-full ${nurse.workloadPercentage >= 85 ? 'bg-red-500' :
                                                nurse.workloadPercentage >= 70 ? 'bg-orange-500' :
                                                    nurse.workloadPercentage >= 50 ? 'bg-yellow-500' : 'bg-green-500'
                                            }`}
                                        style={{ width: `${nurse.workloadPercentage}%` }}
                                    />
                                </div>
                                <div className="flex justify-between text-xs">
                                    <span className="text-muted-foreground">Workload</span>
                                    <span className="font-semibold">{nurse.workloadPercentage}%</span>
                                </div>
                                <div className="text-xs text-muted-foreground">
                                    Acuity Score: {nurse.acuityScore}
                                </div>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>

            {/* Filters and Search */}
            <Card>
                <CardHeader>
                    <CardTitle>Patient List</CardTitle>
                    <CardDescription>View and manage all patient assignments</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex gap-4 mb-4">
                        <div className="flex-1 relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search by name, bed, or patient ID..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-10"
                            />
                        </div>
                        <Select value={filterAcuity} onValueChange={setFilterAcuity}>
                            <SelectTrigger className="w-[180px]">
                                <Filter className="mr-2 h-4 w-4" />
                                <SelectValue placeholder="Acuity Level" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Acuity</SelectItem>
                                <SelectItem value="1">Level 1</SelectItem>
                                <SelectItem value="2">Level 2</SelectItem>
                                <SelectItem value="3">Level 3</SelectItem>
                                <SelectItem value="4">Level 4</SelectItem>
                                <SelectItem value="5">Level 5</SelectItem>
                            </SelectContent>
                        </Select>
                        <Select value={filterAssignment} onValueChange={setFilterAssignment}>
                            <SelectTrigger className="w-[180px]">
                                <SelectValue placeholder="Assignment Status" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Patients</SelectItem>
                                <SelectItem value="assigned">Assigned</SelectItem>
                                <SelectItem value="unassigned">Unassigned</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Patient Table */}
                    <div className="border rounded-lg">
                        <div className="grid grid-cols-12 gap-4 p-4 bg-slate-50 dark:bg-slate-900 font-semibold text-sm border-b">
                            <div className="col-span-2">Bed</div>
                            <div className="col-span-3">Patient</div>
                            <div className="col-span-2">Diagnosis</div>
                            <div className="col-span-1">Acuity</div>
                            <div className="col-span-1">Isolation</div>
                            <div className="col-span-2">Assigned Nurse</div>
                            <div className="col-span-1">Action</div>
                        </div>
                        {filteredPatients.map(patient => (
                            <div key={patient.id} className="grid grid-cols-12 gap-4 p-4 border-b hover:bg-slate-50 dark:hover:bg-slate-900/50 items-center">
                                <div className="col-span-2 font-semibold">{patient.bedNumber}</div>
                                <div className="col-span-3">
                                    <div className="font-medium">{patient.patientName}</div>
                                    <div className="text-xs text-muted-foreground">{patient.patientId}</div>
                                </div>
                                <div className="col-span-2 text-sm">{patient.diagnosis}</div>
                                <div className="col-span-1">
                                    <Badge className={`${patient.acuityLevel >= 4 ? 'bg-red-100 text-red-800 border-red-300' :
                                            patient.acuityLevel === 3 ? 'bg-yellow-100 text-yellow-800 border-yellow-300' :
                                                'bg-green-100 text-green-800 border-green-300'
                                        }`}>
                                        L{patient.acuityLevel}
                                    </Badge>
                                </div>
                                <div className="col-span-1">
                                    {patient.isolationStatus !== 'None' && (
                                        <Badge variant="outline" className="text-xs">
                                            {patient.isolationStatus}
                                        </Badge>
                                    )}
                                </div>
                                <div className="col-span-2">
                                    <Select
                                        value={patient.nurseId || 'unassigned'}
                                        onValueChange={(value) => value !== 'unassigned' && handleReassign(patient.id, value)}
                                    >
                                        <SelectTrigger className="h-9">
                                            <SelectValue placeholder="Unassigned" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="unassigned" disabled>Select Nurse</SelectItem>
                                            {nurses.filter(n => n.status === 'active').map(nurse => (
                                                <SelectItem key={nurse.id} value={nurse.id}>
                                                    <div className="flex items-center justify-between gap-2">
                                                        <span>{nurse.name}</span>
                                                        <Badge variant="outline" className="text-xs">
                                                            {nurse.currentPatients}/{nurse.maxCapacity}
                                                        </Badge>
                                                    </div>
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="col-span-1">
                                    <Button size="sm" variant="ghost">
                                        <ArrowLeftRight className="h-4 w-4" />
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
