import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { useAuthStore } from '@/store/authStore'
import { useNavigate } from 'react-router-dom'
import {
    Users,
    Clock,
    Bell,
    Shield,
    AlertOctagon,
    AlertTriangle,
    Bed,
    UserCheck,
    ClipboardList,
    TrendingUp,
    MoreHorizontal
} from 'lucide-react'
import { WardBedMap } from '@/features/nurse/components/WardBedMap'
import type { AcuityLevel } from '@/types/nursing'
import toast from 'react-hot-toast'

// Mock Data for "Real-Time Nurse Status"
const nurseStatusData = [
    { id: '1', name: 'Sarah Martinez', status: 'active', patients: 3, maxCapacity: 5, workloadPercentage: 60, acuity: 'High', assignments: ['304', '305', '306'], skills: ['ICU', 'Cardiac'] },
    { id: '2', name: 'Jessica Smith', status: 'active', patients: 2, maxCapacity: 5, workloadPercentage: 40, acuity: 'Medium', assignments: ['308', '309'], skills: ['Pediatrics', 'General'] },
    { id: '3', name: 'David Wilson', status: 'break', patients: 3, maxCapacity: 4, workloadPercentage: 75, acuity: 'Low', assignments: ['301', '302', '303'], skills: ['Emergency'] },
    { id: '4', name: 'Emily Chen', status: 'active', patients: 4, maxCapacity: 5, workloadPercentage: 80, acuity: 'High', assignments: ['310', '311', '312', '313'], skills: ['ICU', 'Surgery'] },
    { id: '5', name: 'Michael Brown', status: 'off-duty', patients: 0, maxCapacity: 5, workloadPercentage: 0, acuity: '-', assignments: [], skills: ['General'] },
    { id: '6', name: 'Lisa Taylor', status: 'active', patients: 2, maxCapacity: 5, workloadPercentage: 40, acuity: 'Medium', assignments: ['307', '314'], skills: ['Cardiac'] },
]

// Mock Data for "Pending Tasks"
const pendingTasksData = [
    { id: 1, task: 'Verify Narcotic Counts', assignedTo: 'Sarah M.', time: '14:00', priority: 'High', status: 'Pending' },
    { id: 2, task: 'Approve Shift Swaps', assignedTo: 'Charge Nurse', time: '15:30', priority: 'Medium', status: 'Pending' },
    { id: 3, task: 'Review Incident Report #1023', assignedTo: 'Charge Nurse', time: '16:00', priority: 'High', status: 'Pending' },
    { id: 4, task: 'Pharmacy Restock Approval', assignedTo: 'Charge Nurse', time: '16:30', priority: 'Low', status: 'Pending' },
    { id: 5, task: 'Night Shift Huddle Prep', assignedTo: 'All Staff', time: '18:45', priority: 'Medium', status: 'Pending' },
]

export function ChargeNurseDashboard() {
    const user = useAuthStore((state) => state.user)
    const navigate = useNavigate()
    // Shift information
    const shiftInfo = {
        type: 'Day Shift',
        start: '07:00 AM',
        end: '03:00 PM',
        hoursRemaining: 5.75,
    }

    // --- MOCK DATA FOR WARD BED MAP (Kept for integration) ---
    const [beds] = useState([
        { bedNumber: '304', patientName: 'Viola Cremin', acuityLevel: 4 as AcuityLevel, nurseName: 'Sarah Martinez', nurseId: 'nurse-1', isEmpty: false },
        { bedNumber: '305', patientName: 'Lee Senger', acuityLevel: 3 as AcuityLevel, nurseName: 'Sarah Martinez', nurseId: 'nurse-1', isEmpty: false },
        { bedNumber: '306', patientName: 'Roy Ferry', acuityLevel: 1 as AcuityLevel, nurseName: 'Sarah Martinez', nurseId: 'nurse-1', isEmpty: false },
        { bedNumber: '308', patientName: 'Phyllis Ondricka', acuityLevel: 5 as AcuityLevel, nurseName: 'Jessica Smith', nurseId: 'nurse-2', isEmpty: false },
        { bedNumber: '309', patientName: 'John Doe', acuityLevel: 3 as AcuityLevel, nurseName: 'Jessica Smith', nurseId: 'nurse-2', isEmpty: false },
        { bedNumber: '310', isEmpty: true },
        { bedNumber: '311', isEmpty: true },
        { bedNumber: '312', isEmpty: true },
    ])

    const [showWardMap, setShowWardMap] = useState(false)

    return (
        <div className="space-y-6 p-1">
            {/* Header Area */}
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                        Nurse Incharge Dashboard
                    </h1>
                    <p className="text-muted-foreground mt-1">
                        Welcome back, Charge Nurse {user?.name || 'Sarah Martinez'}
                    </p>
                </div>

                {/* Shift Timer Card */}
                <Card className="border-teal-500 border-2 shadow-sm min-w-[250px]">
                    <CardContent className="p-4 flex items-center gap-4">
                        <div className="h-10 w-10 rounded-full bg-teal-100 dark:bg-teal-900/30 flex items-center justify-center text-teal-600">
                            <Clock className="h-6 w-6" />
                        </div>
                        <div>
                            <p className="font-bold text-lg text-teal-950 dark:text-teal-50">{shiftInfo.type}</p>
                            <p className="text-xs text-muted-foreground">{shiftInfo.start} - {shiftInfo.end}</p>
                            <p className="text-xs font-semibold text-red-500 mt-1 flex items-center gap-1">
                                <Clock className="h-3 w-3" /> {shiftInfo.hoursRemaining}h remaining
                            </p>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Critical Alerts Ribbon */}
            <Card className="border-l-4 border-l-red-500 bg-red-50/50 dark:bg-red-950/10 shadow-sm">
                <CardHeader className="pb-2">
                    <CardTitle className="flex items-center gap-2 text-red-700 dark:text-red-400 text-lg">
                        <Bell className="h-5 w-5 animate-pulse" />
                        Critical Alerts (3)
                    </CardTitle>
                    <CardDescription>Immediate attention required</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                    {/* Alert 1 */}
                    <div className="flex items-center justify-between p-3 bg-white dark:bg-slate-900 rounded-lg border border-red-100 dark:border-red-900/50 shadow-sm">
                        <div className="flex items-center gap-3">
                            <div className="h-8 w-8 rounded-full bg-red-100 flex items-center justify-center text-red-600">
                                <AlertOctagon className="h-5 w-5" />
                            </div>
                            <div>
                                <p className="font-semibold text-slate-800 dark:text-slate-200">2 patients with EWS {'>'} 7</p>
                                <p className="text-xs text-red-500 font-medium">Ews Alert</p>
                            </div>
                        </div>
                        <Button size="sm" className="bg-red-600 hover:bg-red-700 text-white" onClick={() => navigate('/charge-nurse/ews-monitoring')}>Check Now</Button>
                    </div>

                    {/* Alert 2 */}
                    <div className="flex items-center justify-between p-3 bg-white dark:bg-slate-900 rounded-lg border border-red-100 dark:border-red-900/50 shadow-sm">
                        <div className="flex items-center gap-3">
                            <div className="h-8 w-8 rounded-full bg-orange-100 flex items-center justify-center text-orange-600">
                                <UserCheck className="h-5 w-5" />
                            </div>
                            <div>
                                <p className="font-semibold text-slate-800 dark:text-slate-200">4 patients unassigned</p>
                                <p className="text-xs text-orange-500 font-medium">Assignment Alert</p>
                            </div>
                        </div>
                        <Button
                            size="sm"
                            className="bg-orange-500 hover:bg-orange-600 text-white"
                            onClick={() => setShowWardMap(!showWardMap)}
                        >
                            {showWardMap ? 'Hide Map' : 'Assign Now'}
                        </Button>
                    </div>

                    {/* Alert 3 */}
                    <div className="flex items-center justify-between p-3 bg-white dark:bg-slate-900 rounded-lg border border-red-100 dark:border-red-900/50 shadow-sm">
                        <div className="flex items-center gap-3">
                            <div className="h-8 w-8 rounded-full bg-yellow-100 flex items-center justify-center text-yellow-600">
                                <Shield className="h-5 w-5" />
                            </div>
                            <div>
                                <p className="font-semibold text-slate-800 dark:text-slate-200">1 fall incident report pending</p>
                                <p className="text-xs text-yellow-600 font-medium">Incident Alert</p>
                            </div>
                        </div>
                        <Button size="sm" variant="destructive" className="bg-red-700 hover:bg-red-800" onClick={() => navigate('/charge-nurse/incidents')}>Complete Report</Button>
                    </div>
                </CardContent>
            </Card>

            {/* Conditional Ward Map Display */}
            {showWardMap && (
                <div className="animate-in fade-in zoom-in duration-300 mb-6">
                    <WardBedMap
                        beds={beds}
                        wardName="General Medical Ward A"
                        availableNurses={nurseStatusData.map(n => ({
                            id: String(n.id),
                            name: n.name,
                            currentPatients: n.patients,
                            maxCapacity: n.maxCapacity || 5,
                            workloadPercentage: n.workloadPercentage || 0,
                            skills: n.skills,
                            status: n.status as 'active' | 'break' | 'off-duty'
                        }))}
                        unassignedPatients={[
                            { id: 'u1', name: 'Alice Springer', acuityLevel: 3 },
                            { id: 'u2', name: 'Bob Brown', acuityLevel: 2 },
                            { id: 'u3', name: 'Charlie Davis', acuityLevel: 4 },
                            { id: 'u4', name: 'Diana Evans', acuityLevel: 1 },
                        ]}
                    />
                </div>
            )}

            {/* Key Metrics Grid */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {/* Card 1: Total Patients */}
                <Card className="border-l-4 border-l-blue-500 shadow-sm">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">Total Patients</CardTitle>
                        <Bed className="h-4 w-4 text-blue-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold text-blue-600">24</div>
                        <p className="text-xs text-muted-foreground mt-1">20 assigned, 4 unassigned</p>
                    </CardContent>
                </Card>

                {/* Card 2: Nurses on Duty */}
                <Card className="border-l-4 border-l-teal-500 shadow-sm">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">Nurses on Duty</CardTitle>
                        <Users className="h-4 w-4 text-teal-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold text-teal-600">6</div>
                        <p className="text-xs text-muted-foreground mt-1">6 total staff</p>
                    </CardContent>
                </Card>

                {/* Card 3: Average Workload */}
                <Card className="border-l-4 border-l-yellow-500 shadow-sm">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">Average Workload</CardTitle>
                        <TrendingUp className="h-4 w-4 text-yellow-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold text-yellow-600 mb-2">68%</div>
                        <Progress value={68} className="h-2 bg-yellow-100" />
                    </CardContent>
                </Card>

                {/* Card 4: High Acuity */}
                <Card className="border-l-4 border-l-orange-500 shadow-sm">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">High Acuity</CardTitle>
                        <AlertTriangle className="h-4 w-4 text-orange-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold text-orange-600">5</div>
                        <p className="text-xs text-muted-foreground mt-1">Level 4-5 patients</p>
                    </CardContent>
                </Card>
            </div>

            {/* Quick Patient Assignment Section */}
            <Card className="shadow-md border-blue-200 dark:border-blue-800">
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <div>
                            <CardTitle className="flex items-center gap-2">
                                <UserCheck className="h-5 w-5 text-blue-600" />
                                Quick Patient Assignment
                            </CardTitle>
                            <CardDescription>Assign unassigned patients to available nurses</CardDescription>
                        </div>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => navigate('/charge-nurse/patient-assignments')}
                        >
                            View All Assignments
                        </Button>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="grid md:grid-cols-2 gap-6">
                        {/* Left: Unassigned Patients */}
                        <div>
                            <h3 className="text-sm font-semibold mb-3 text-orange-700 dark:text-orange-400 flex items-center gap-2">
                                <AlertTriangle className="h-4 w-4" />
                                Unassigned Patients (4)
                            </h3>
                            <div className="space-y-2">
                                {[
                                    { id: 'u1', name: 'Alice Springer', bed: '310', acuity: 3, diagnosis: 'CHF' },
                                    { id: 'u2', name: 'Bob Brown', bed: '311', acuity: 2, diagnosis: 'Diabetes Management' },
                                    { id: 'u3', name: 'Charlie Davis', bed: '312', acuity: 4, diagnosis: 'Stroke' },
                                    { id: 'u4', name: 'Diana Evans', bed: '313', acuity: 1, diagnosis: 'Observation' },
                                ].map(patient => (
                                    <div key={patient.id} className="p-3 border rounded-lg bg-orange-50/50 dark:bg-orange-950/20 border-orange-200 dark:border-orange-900">
                                        <div className="flex items-start justify-between mb-2">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2">
                                                    <p className="font-semibold text-sm">{patient.name}</p>
                                                    <Badge className={`text-xs ${patient.acuity >= 4 ? 'bg-red-100 text-red-800 border-red-300' :
                                                        patient.acuity === 3 ? 'bg-yellow-100 text-yellow-800 border-yellow-300' :
                                                            'bg-green-100 text-green-800 border-green-300'
                                                        }`}>
                                                        L{patient.acuity}
                                                    </Badge>
                                                </div>
                                                <p className="text-xs text-muted-foreground">Bed {patient.bed} • {patient.diagnosis}</p>
                                            </div>
                                        </div>
                                        <div className="flex gap-2">
                                            <select
                                                className="flex-1 h-8 text-xs border rounded px-2 bg-white dark:bg-slate-900"
                                                defaultValue=""
                                                onChange={(e) => {
                                                    if (e.target.value) {
                                                        const nurse = nurseStatusData.find(n => n.id === e.target.value)
                                                        toast.success(`${patient.name} assigned to ${nurse?.name}`)
                                                    }
                                                }}
                                            >
                                                <option value="" disabled>Select Nurse...</option>
                                                {nurseStatusData
                                                    .filter(n => n.status === 'active')
                                                    .sort((a, b) => a.workloadPercentage - b.workloadPercentage)
                                                    .map((nurse, idx) => (
                                                        <option key={nurse.id} value={nurse.id}>
                                                            {nurse.name} ({nurse.patients}/{nurse.maxCapacity}) - {nurse.workloadPercentage}%
                                                            {idx === 0 && nurse.workloadPercentage < 80 ? ' ⭐ Best Match' : ''}
                                                        </option>
                                                    ))
                                                }
                                            </select>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Right: Available Nurses */}
                        <div>
                            <h3 className="text-sm font-semibold mb-3 text-green-700 dark:text-green-400 flex items-center gap-2">
                                <Users className="h-4 w-4" />
                                Available Nurses (6)
                            </h3>
                            <div className="space-y-2">
                                {nurseStatusData
                                    .sort((a, b) => a.workloadPercentage - b.workloadPercentage)
                                    .map((nurse, idx) => (
                                        <div key={nurse.id} className={`p-3 border rounded-lg ${nurse.status === 'active' ? 'bg-green-50/50 dark:bg-green-950/20 border-green-200 dark:border-green-900' :
                                            nurse.status === 'break' ? 'bg-yellow-50/50 dark:bg-yellow-950/20 border-yellow-200 dark:border-yellow-900' :
                                                'bg-slate-50/50 dark:bg-slate-950/20 border-slate-200 dark:border-slate-900'
                                            }`}>
                                            <div className="flex items-center justify-between mb-2">
                                                <div className="flex items-center gap-2">
                                                    <div className={`h-2 w-2 rounded-full ${nurse.status === 'active' ? 'bg-green-500' :
                                                        nurse.status === 'break' ? 'bg-yellow-500' : 'bg-slate-300'
                                                        }`} />
                                                    <p className="font-semibold text-sm">{nurse.name}</p>
                                                    {idx === 0 && nurse.status === 'active' && nurse.workloadPercentage < 80 && (
                                                        <Badge variant="secondary" className="bg-green-100 text-green-700 text-[10px] h-4 px-1">
                                                            Best Available
                                                        </Badge>
                                                    )}
                                                </div>
                                                <Badge variant="outline" className="text-xs">
                                                    {nurse.patients}/{nurse.maxCapacity}
                                                </Badge>
                                            </div>
                                            <div className="space-y-1">
                                                <div className="flex items-center justify-between text-xs">
                                                    <span className="text-muted-foreground">Workload</span>
                                                    <span className={`font-semibold ${nurse.workloadPercentage >= 85 ? 'text-red-600' :
                                                        nurse.workloadPercentage >= 70 ? 'text-orange-600' :
                                                            nurse.workloadPercentage >= 50 ? 'text-yellow-600' : 'text-green-600'
                                                        }`}>
                                                        {nurse.workloadPercentage}%
                                                    </span>
                                                </div>
                                                <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-1.5">
                                                    <div
                                                        className={`h-1.5 rounded-full ${nurse.workloadPercentage >= 85 ? 'bg-red-500' :
                                                            nurse.workloadPercentage >= 70 ? 'bg-orange-500' :
                                                                nurse.workloadPercentage >= 50 ? 'bg-yellow-500' : 'bg-green-500'
                                                            }`}
                                                        style={{ width: `${nurse.workloadPercentage}%` }}
                                                    />
                                                </div>
                                                {nurse.skills && (
                                                    <p className="text-[10px] text-muted-foreground mt-1">
                                                        Skills: {nurse.skills.join(', ')}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Bottom Section: Nurse Status and Pending Tasks */}

            <div className="grid gap-6 lg:grid-cols-2">

                {/* Left: Nurse Status List */}
                <Card className="shadow-md border-slate-200 dark:border-slate-800">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Users className="h-5 w-5 text-blue-600" />
                            Nurse Status (Real-Time)
                        </CardTitle>
                        <CardDescription>Current availability and workload</CardDescription>
                    </CardHeader>
                    <CardContent className="p-0">
                        <div className="divide-y divide-slate-100 dark:divide-slate-800">
                            {nurseStatusData.map((nurse) => (
                                <div key={nurse.id} className="flex items-center justify-between p-4 hover:bg-slate-50 dark:hover:bg-slate-900/30 transition-colors">
                                    <div className="flex items-center gap-3">
                                        <div className={`h-2 w-2 rounded-full ${nurse.status === 'active' ? 'bg-green-500' :
                                            nurse.status === 'break' ? 'bg-yellow-500' : 'bg-slate-300'
                                            }`} />
                                        <div>
                                            <p className="font-semibold text-sm text-slate-800 dark:text-slate-200">{nurse.name}</p>
                                            <p className="text-xs text-muted-foreground capitalize">{nurse.status} • {nurse.patients} Patients</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Badge variant="outline" className={`${nurse.acuity === 'High' ? 'bg-red-50 text-red-700 border-red-200' :
                                            nurse.acuity === 'Medium' ? 'bg-yellow-50 text-yellow-700 border-yellow-200' :
                                                'bg-slate-50 text-slate-600 border-slate-200'
                                            } `}>
                                            {nurse.acuity === '-' ? 'No Assignments' : `${nurse.acuity} Load`}
                                        </Badge>
                                        <Button variant="ghost" size="icon" className="h-8 w-8">
                                            <MoreHorizontal className="h-4 w-4 text-slate-400" />
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                {/* Right: Pending Tasks */}
                <Card className="shadow-md border-slate-200 dark:border-slate-800">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <ClipboardList className="h-5 w-5 text-purple-600" />
                            Pending Tasks (5)
                        </CardTitle>
                        <CardDescription>Action items for today</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        {pendingTasksData.map((task) => (
                            <div key={task.id} className="flex items-start gap-3 p-3 rounded-lg border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm hover:shadow-md transition-all">
                                <div className={`mt - 1 h - 2 w - 2 rounded - full flex - shrink - 0 ${task.priority === 'High' ? 'bg-red-500' :
                                    task.priority === 'Medium' ? 'bg-orange-500' : 'bg-blue-500'
                                    } `} />
                                <div className="flex-1">
                                    <div className="flex justify-between items-start">
                                        <p className="font-medium text-sm text-slate-800 dark:text-slate-200">{task.task}</p>
                                        <span className="text-xs text-slate-500 font-mono">{task.time}</span>
                                    </div>
                                    <div className="flex justify-between items-center mt-2">
                                        <span className="text-xs text-muted-foreground">Assigned to: <span className="font-medium text-slate-700 dark:text-slate-300">{task.assignedTo}</span></span>
                                        <Button variant="ghost" size="sm" className="h-6 text-xs text-blue-600 hover:text-blue-700 hover:bg-blue-50">View</Button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </CardContent>
                </Card>

            </div>
        </div>
    )
}
