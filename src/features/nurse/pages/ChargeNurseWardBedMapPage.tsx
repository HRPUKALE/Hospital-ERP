import { useState } from 'react'
import { WardBedMap } from '../components/WardBedMap'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { AlertCircle, ArrowLeft } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import type { AcuityLevel } from '@/types/nursing'
import toast from 'react-hot-toast'

// Mock available nurses for CHARGE NURSE view
const availableNurses = [
    {
        id: 'nurse-1',
        name: 'Sarah Johnson',
        currentPatients: 2,
        maxCapacity: 5,
        workloadPercentage: 40,
        skills: ['ICU', 'Cardiac'],
        status: 'active' as const
    },
    {
        id: 'nurse-2',
        name: 'Michael Chen',
        currentPatients: 3,
        maxCapacity: 5,
        workloadPercentage: 60,
        skills: ['Pediatrics', 'General'],
        status: 'active' as const
    },
    {
        id: 'nurse-3',
        name: 'Emily Rodriguez',
        currentPatients: 0,
        maxCapacity: 5,
        workloadPercentage: 0,
        skills: ['Emergency', 'Trauma'],
        status: 'active' as const
    },
    {
        id: 'nurse-4',
        name: 'David Kim',
        currentPatients: 4,
        maxCapacity: 5,
        workloadPercentage: 80,
        skills: ['Surgery', 'ICU'],
        status: 'active' as const
    },
]

// Mock unassigned patients
const initialUnassignedPatients = [
    { id: 'pat-unassigned-1', name: 'Emily Davis', acuityLevel: 5 as AcuityLevel },
    { id: 'pat-unassigned-2', name: 'James Wilson', acuityLevel: 1 as AcuityLevel },
    { id: 'pat-unassigned-3', name: 'Alice Springer', acuityLevel: 3 as AcuityLevel },
    { id: 'pat-unassigned-4', name: 'Bob Brown', acuityLevel: 2 as AcuityLevel },
]

// Mock bed data for CHARGE NURSE (full ward view)
const initialBeds = [
    // Ward A - Beds 101-110
    { bedNumber: 'A-101', patientName: 'John Doe', acuityLevel: 3 as AcuityLevel, nurseName: 'Sarah Johnson', nurseId: 'nurse-1', isEmpty: false },
    { bedNumber: 'A-102', patientName: 'Mary Smith', acuityLevel: 4 as AcuityLevel, nurseName: 'Sarah Johnson', nurseId: 'nurse-1', isEmpty: false },
    { bedNumber: 'A-103', patientName: 'Robert Johnson', acuityLevel: 2 as AcuityLevel, nurseName: 'Michael Chen', nurseId: 'nurse-2', isEmpty: false },
    { bedNumber: 'A-104', patientName: undefined, acuityLevel: undefined, nurseName: undefined, nurseId: undefined, isEmpty: true },
    { bedNumber: 'A-105', patientName: undefined, acuityLevel: undefined, nurseName: undefined, nurseId: undefined, isEmpty: true },
    { bedNumber: 'A-106', patientName: undefined, acuityLevel: undefined, nurseName: undefined, nurseId: undefined, isEmpty: true },
    { bedNumber: 'A-107', patientName: undefined, acuityLevel: undefined, nurseName: undefined, nurseId: undefined, isEmpty: true },
    { bedNumber: 'A-108', patientName: 'Lisa Brown', acuityLevel: 3 as AcuityLevel, nurseName: 'Michael Chen', nurseId: 'nurse-2', isEmpty: false },
    { bedNumber: 'A-109', patientName: 'David Wilson', acuityLevel: 2 as AcuityLevel, nurseName: 'Michael Chen', nurseId: 'nurse-2', isEmpty: false },
    { bedNumber: 'A-110', patientName: undefined, acuityLevel: undefined, nurseName: undefined, nurseId: undefined, isEmpty: true },

    // Ward B - Beds 201-210
    { bedNumber: 'B-201', patientName: 'Patient 6', acuityLevel: 2 as AcuityLevel, nurseName: 'David Kim', nurseId: 'nurse-4', isEmpty: false },
    { bedNumber: 'B-202', patientName: 'Patient 7', acuityLevel: 3 as AcuityLevel, nurseName: 'David Kim', nurseId: 'nurse-4', isEmpty: false },
    { bedNumber: 'B-203', patientName: 'Patient 8', acuityLevel: 3 as AcuityLevel, nurseName: 'David Kim', nurseId: 'nurse-4', isEmpty: false },
    { bedNumber: 'B-204', patientName: 'Patient 9', acuityLevel: 2 as AcuityLevel, nurseName: 'David Kim', nurseId: 'nurse-4', isEmpty: false },
    { bedNumber: 'B-205', patientName: undefined, acuityLevel: undefined, nurseName: undefined, nurseId: undefined, isEmpty: true },
    { bedNumber: 'B-206', patientName: undefined, acuityLevel: undefined, nurseName: undefined, nurseId: undefined, isEmpty: true },
    { bedNumber: 'B-207', patientName: undefined, acuityLevel: undefined, nurseName: undefined, nurseId: undefined, isEmpty: true },
    { bedNumber: 'B-208', patientName: undefined, acuityLevel: undefined, nurseName: undefined, nurseId: undefined, isEmpty: true },
    { bedNumber: 'B-209', patientName: undefined, acuityLevel: undefined, nurseName: undefined, nurseId: undefined, isEmpty: true },
    { bedNumber: 'B-210', patientName: undefined, acuityLevel: undefined, nurseName: undefined, nurseId: undefined, isEmpty: true },
]

export function ChargeNurseWardBedMapPage() {
    const navigate = useNavigate()
    const [beds, setBeds] = useState(initialBeds)
    const [unassignedPatients, setUnassignedPatients] = useState(initialUnassignedPatients)

    const handleAssignPatientToBed = (bedNumber: string, patientId: string, nurseId: string) => {
        // Find the patient and nurse
        const patient = unassignedPatients.find(p => p.id === patientId)
        const nurse = availableNurses.find(n => n.id === nurseId)
        if (!patient || !nurse) return

        // Update the bed with both patient and nurse
        setBeds(prevBeds =>
            prevBeds.map(bed =>
                bed.bedNumber === bedNumber
                    ? {
                        ...bed,
                        patientName: patient.name,
                        acuityLevel: patient.acuityLevel,
                        isEmpty: false,
                        nurseName: nurse.name,
                        nurseId: nurse.id,
                    }
                    : bed
            )
        )

        // Remove patient from unassigned list
        setUnassignedPatients(prev => prev.filter(p => p.id !== patientId))

        toast.success(`${patient.name} assigned to bed ${bedNumber} with nurse ${nurse.name}`)
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <Button variant="ghost" size="icon" onClick={() => navigate('/charge-nurse/dashboard')}>
                    <ArrowLeft className="h-6 w-6" />
                </Button>
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Ward Bed Overview - Charge Nurse</h1>
                    <p className="text-muted-foreground mt-1">
                        Manage all beds, patients, and nurse assignments across the ward
                    </p>
                </div>
            </div>

            {/* Unassigned Patients Alert */}
            {unassignedPatients.length > 0 && (
                <Card className="border-orange-200 bg-orange-50/50">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-orange-800">
                            <AlertCircle className="h-5 w-5" />
                            {unassignedPatients.length} Patient{unassignedPatients.length > 1 ? 's' : ''} Waiting for Bed Assignment
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="flex flex-wrap gap-2">
                            {unassignedPatients.map((patient) => (
                                <div
                                    key={patient.id}
                                    className="flex items-center gap-2 bg-white px-3 py-2 rounded-lg border border-orange-200"
                                >
                                    <span className="font-semibold">{patient.name}</span>
                                    <Badge
                                        variant="outline"
                                        className={`${patient.acuityLevel >= 4 ? 'bg-red-100 text-red-800 border-red-300' :
                                            patient.acuityLevel === 3 ? 'bg-yellow-100 text-yellow-800 border-yellow-300' :
                                                'bg-green-100 text-green-800 border-green-300'
                                            }`}
                                    >
                                        Level {patient.acuityLevel}
                                    </Badge>
                                </div>
                            ))}
                        </div>
                        <p className="text-sm text-orange-700 mt-3">
                            💡 <strong>Click on an empty bed</strong> to assign patient and nurse together
                        </p>
                    </CardContent>
                </Card>
            )}

            {/* Ward Bed Map */}
            <WardBedMap
                beds={beds}
                wardName="General Ward A & B (Full Ward View)"
                onAssignPatientToBed={handleAssignPatientToBed}
                unassignedPatients={unassignedPatients}
                availableNurses={availableNurses}
            />
        </div>
    )
}
