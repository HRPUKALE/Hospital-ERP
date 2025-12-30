import { useState } from 'react'
import { WardBedMap } from '../components/WardBedMap'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { AlertCircle, ArrowLeft } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { AcuityLevel } from '@/types/nursing'

// Mock data for REGULAR NURSE view (only their assigned patients)

// Mock bed data for NURSE (only their assigned beds)
const initialBeds = [
    // Only beds assigned to this nurse
    { bedNumber: 'A-101', patientName: 'John Doe', acuityLevel: 3 as AcuityLevel, nurseName: 'Sarah Johnson', nurseId: 'nurse-1', isEmpty: false },
    { bedNumber: 'A-102', patientName: 'Mary Smith', acuityLevel: 4 as AcuityLevel, nurseName: 'Sarah Johnson', nurseId: 'nurse-1', isEmpty: false },
    { bedNumber: 'A-107', patientName: undefined, acuityLevel: undefined, nurseName: undefined, nurseId: undefined, isEmpty: true },
]

export function NurseWardBedMapPage() {
    const navigate = useNavigate()
    const [beds] = useState(initialBeds)

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <Button variant="ghost" size="icon" onClick={() => navigate('/dashboard')}>
                    <ArrowLeft className="h-6 w-6" />
                </Button>
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">My Assigned Beds</h1>
                    <p className="text-muted-foreground mt-1">
                        View your assigned patients and bed locations
                    </p>
                </div>
            </div>

            {/* Info Card */}
            <Card className="border-blue-200 bg-blue-50/50">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-blue-800">
                        <AlertCircle className="h-5 w-5" />
                        Your Current Assignment
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-sm text-blue-700">
                        You are currently assigned to <strong>{beds.filter(b => !b.isEmpty).length} patients</strong>.
                        Contact your Charge Nurse for any bed reassignments or new patient assignments.
                    </p>
                </CardContent>
            </Card>

            {/* Ward Bed Map - Read-only for regular nurses */}
            <WardBedMap
                beds={beds}
                wardName="My Assigned Beds"
                // No onAssignPatientToBed callback - read-only for nurses
                unassignedPatients={[]}
                availableNurses={[]}
            />
        </div>
    )
}
