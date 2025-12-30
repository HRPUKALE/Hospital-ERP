import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { Bed, User, AlertCircle, Plus } from 'lucide-react'
import { useState } from 'react'
import toast from 'react-hot-toast'
import type { AcuityLevel } from '@/types/nursing'

interface BedInfo {
    bedNumber: string
    patientName?: string
    acuityLevel?: AcuityLevel
    nurseName?: string
    nurseId?: string
    isEmpty: boolean
}

interface NurseInfo {
    id: string
    name: string
    currentPatients: number
    maxCapacity: number
    workloadPercentage: number
    skills?: string[] // Added skills
    status?: 'active' | 'break' | 'off-duty'
}

interface WardBedMapProps {
    beds: BedInfo[]
    wardName: string
    onAssignPatientToBed?: (bedNumber: string, patientId: string, nurseId: string) => void
    unassignedPatients?: Array<{ id: string; name: string; acuityLevel: AcuityLevel }>
    availableNurses?: NurseInfo[]
}

export function WardBedMap({
    beds,
    wardName,
    onAssignPatientToBed,
    unassignedPatients = [],
    availableNurses = []
}: WardBedMapProps) {
    const [selectedBed, setSelectedBed] = useState<string | null>(null)
    const [selectedPatient, setSelectedPatient] = useState<string>('')
    const [selectedNurse, setSelectedNurse] = useState<string>('')
    const [showAssignDialog, setShowAssignDialog] = useState(false)

    const getAcuityColor = (level?: AcuityLevel): string => {
        if (!level) return 'bg-slate-100 border-slate-300'
        switch (level) {
            case 1: return 'bg-green-100 border-green-400'
            case 2: return 'bg-blue-100 border-blue-400'
            case 3: return 'bg-yellow-100 border-yellow-400'
            case 4: return 'bg-orange-100 border-orange-400'
            case 5: return 'bg-red-100 border-red-400'
        }
    }

    const emptyBeds = beds.filter(b => b.isEmpty).length
    const occupiedBeds = beds.filter(b => !b.isEmpty).length

    const handleBedClick = (bed: BedInfo) => {
        if (bed.isEmpty && unassignedPatients.length > 0) {
            setSelectedBed(bed.bedNumber)
            setShowAssignDialog(true)
        }
    }

    const handleAssign = () => {
        if (selectedBed && selectedPatient && selectedNurse && onAssignPatientToBed) {
            onAssignPatientToBed(selectedBed, selectedPatient, selectedNurse)
            const patient = unassignedPatients.find(p => p.id === selectedPatient)
            const nurse = availableNurses.find(n => n.id === selectedNurse)
            toast.success(`${patient?.name} assigned to bed ${selectedBed} with nurse ${nurse?.name}`)
            setShowAssignDialog(false)
            setSelectedBed(null)
            setSelectedPatient('')
            setSelectedNurse('')
        }
    }

    const selectedPatientData = unassignedPatients.find(p => p.id === selectedPatient)

    return (
        <>
            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <CardTitle className="flex items-center gap-2">
                            <Bed className="h-5 w-5 text-blue-600" />
                            {wardName} - Bed Map
                        </CardTitle>
                        <div className="flex gap-3 text-sm">
                            <span className="font-semibold text-green-600">{emptyBeds} Empty</span>
                            <span className="font-semibold text-blue-600">{occupiedBeds} Occupied</span>
                            {unassignedPatients.length > 0 && (
                                <span className="font-semibold text-orange-600">{unassignedPatients.length} Waiting</span>
                            )}
                        </div>
                    </div>
                    {unassignedPatients.length > 0 && (
                        <p className="text-sm text-muted-foreground mt-2">
                            💡 Click on an empty bed to assign a patient and nurse
                        </p>
                    )}
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-2">
                        {beds.map((bed) => (
                            <div
                                key={bed.bedNumber}
                                onClick={() => handleBedClick(bed)}
                                className={`p-2 rounded-lg border-2 transition-all ${bed.isEmpty
                                    ? 'bg-slate-50 border-slate-300 hover:border-teal-400 hover:bg-teal-50 cursor-pointer hover:shadow-md'
                                    : `${getAcuityColor(bed.acuityLevel)} hover:shadow-lg`
                                    }`}
                            >
                                {/* Bed Number */}
                                <div className="text-center font-bold text-sm mb-1">
                                    {bed.bedNumber}
                                </div>

                                {bed.isEmpty ? (
                                    <div className="text-center text-xs text-slate-500">
                                        <Bed className="h-4 w-4 mx-auto opacity-50 mb-1" />
                                        <span className="text-xs">Empty</span>
                                        {unassignedPatients.length > 0 && (
                                            <Plus className="h-3 w-3 mx-auto mt-1 text-teal-600" />
                                        )}
                                    </div>
                                ) : (
                                    <div className="space-y-1">
                                        {/* Patient Name */}
                                        <div className="text-xs font-semibold truncate" title={bed.patientName}>
                                            {bed.patientName}
                                        </div>

                                        {/* Acuity Level */}
                                        {bed.acuityLevel && (
                                            <Badge
                                                variant="outline"
                                                className={`text-xs w-full justify-center ${bed.acuityLevel >= 4 ? 'bg-red-200 text-red-800 border-red-400' :
                                                    bed.acuityLevel === 3 ? 'bg-yellow-200 text-yellow-800 border-yellow-400' :
                                                        'bg-green-200 text-green-800 border-green-400'
                                                    }`}
                                            >
                                                L{bed.acuityLevel}
                                            </Badge>
                                        )}

                                        {/* Nurse Name */}
                                        {bed.nurseName ? (
                                            <div className="flex items-center gap-1 text-xs text-blue-700">
                                                <User className="h-3 w-3" />
                                                <span className="truncate text-xs" title={bed.nurseName}>
                                                    {bed.nurseName.split(' ')[0]}
                                                </span>
                                            </div>
                                        ) : (
                                            <div className="flex items-center gap-1 text-xs text-orange-600">
                                                <AlertCircle className="h-3 w-3" />
                                                <span className="text-xs">Unassigned</span>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>

                    {/* Legend */}
                    <div className="mt-4 pt-4 border-t">
                        <div className="text-xs font-semibold mb-2">Acuity Levels:</div>
                        <div className="flex flex-wrap gap-2 text-xs">
                            <div className="flex items-center gap-1">
                                <div className="w-4 h-4 rounded bg-green-200 border border-green-400"></div>
                                <span>L1-2 (Low)</span>
                            </div>
                            <div className="flex items-center gap-1">
                                <div className="w-4 h-4 rounded bg-yellow-200 border border-yellow-400"></div>
                                <span>L3 (Medium)</span>
                            </div>
                            <div className="flex items-center gap-1">
                                <div className="w-4 h-4 rounded bg-orange-200 border border-orange-400"></div>
                                <span>L4 (High)</span>
                            </div>
                            <div className="flex items-center gap-1">
                                <div className="w-4 h-4 rounded bg-red-200 border border-red-400"></div>
                                <span>L5 (Critical)</span>
                            </div>
                            <div className="flex items-center gap-1">
                                <div className="w-4 h-4 rounded bg-slate-100 border border-slate-300"></div>
                                <span>Empty (Click to assign)</span>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Enhanced Assign Patient & Nurse Dialog */}
            <Dialog open={showAssignDialog} onOpenChange={setShowAssignDialog}>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2 text-xl">
                            <Bed className="h-5 w-5 text-teal-600" />
                            Assign to Bed {selectedBed}
                        </DialogTitle>
                        <DialogDescription>
                            Assign both patient and nurse at the same time
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 mt-4">
                        {/* Patient Selection */}
                        <div>
                            <Label className="text-sm font-semibold mb-2 block">1. Select Patient: *</Label>
                            <Select value={selectedPatient} onValueChange={setSelectedPatient}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Choose a patient..." />
                                </SelectTrigger>
                                <SelectContent>
                                    {unassignedPatients.map((patient) => (
                                        <SelectItem key={patient.id} value={patient.id}>
                                            <div className="flex items-center gap-2">
                                                <span className="font-medium">{patient.name}</span>
                                                <Badge
                                                    variant="outline"
                                                    className={`text-xs ${patient.acuityLevel >= 4 ? 'bg-red-100 text-red-800 border-red-300' :
                                                        patient.acuityLevel === 3 ? 'bg-yellow-100 text-yellow-800 border-yellow-300' :
                                                            'bg-green-100 text-green-800 border-green-300'
                                                        }`}
                                                >
                                                    L{patient.acuityLevel}
                                                </Badge>
                                            </div>
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        {/* Nurse Selection */}
                        <div>
                            <Label className="text-sm font-semibold mb-2 block">2. Assign Nurse: *</Label>
                            <Select value={selectedNurse} onValueChange={setSelectedNurse} disabled={!selectedPatient}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Choose a nurse..." />
                                </SelectTrigger>
                                <SelectContent>
                                    {availableNurses
                                        .sort((a, b) => {
                                            // Simple scoring: Lower workload = better
                                            const scoreA = (100 - a.workloadPercentage) + (a.status === 'active' ? 50 : 0)
                                            const scoreB = (100 - b.workloadPercentage) + (b.status === 'active' ? 50 : 0)
                                            return scoreB - scoreA
                                        })
                                        .map((nurse, index) => {
                                            const isBestMatch = index === 0 && nurse.workloadPercentage < 90
                                            return (
                                                <SelectItem key={nurse.id} value={nurse.id}>
                                                    <div className="flex items-center justify-between gap-3 w-full">
                                                        <div className="flex flex-col items-start">
                                                            <div className="flex items-center gap-2">
                                                                <span className="font-medium">{nurse.name}</span>
                                                                {isBestMatch && (
                                                                    <Badge variant="secondary" className="bg-green-100 text-green-700 text-[10px] h-5 px-1">
                                                                        Best Match
                                                                    </Badge>
                                                                )}
                                                            </div>
                                                            {nurse.skills && (
                                                                <span className="text-[10px] text-muted-foreground truncate max-w-[150px]">
                                                                    {nurse.skills.join(', ')}
                                                                </span>
                                                            )}
                                                        </div>

                                                        <div className="flex items-center gap-2">
                                                            <span className="text-xs text-muted-foreground">
                                                                {nurse.currentPatients}/{nurse.maxCapacity}
                                                            </span>
                                                            <Badge
                                                                variant="outline"
                                                                className={`text-xs ${nurse.workloadPercentage >= 85 ? 'bg-red-100 text-red-800' :
                                                                    nurse.workloadPercentage >= 70 ? 'bg-orange-100 text-orange-800' :
                                                                        nurse.workloadPercentage >= 50 ? 'bg-yellow-100 text-yellow-800' :
                                                                            'bg-green-100 text-green-800'
                                                                    }`}
                                                            >
                                                                {nurse.workloadPercentage}%
                                                            </Badge>
                                                        </div>
                                                    </div>
                                                </SelectItem>
                                            )
                                        })}
                                </SelectContent>
                            </Select>
                            {!selectedPatient && (
                                <p className="text-xs text-muted-foreground mt-1">Select a patient first</p>
                            )}
                        </div>

                        {/* Summary */}
                        {selectedPatient && selectedNurse && (
                            <div className="bg-teal-50 dark:bg-teal-900/20 p-3 rounded-lg border border-teal-200">
                                <div className="text-sm font-semibold text-teal-800 dark:text-teal-400 mb-2">
                                    ✅ Ready to Assign:
                                </div>
                                <div className="text-sm space-y-1">
                                    <div><strong>Patient:</strong> {selectedPatientData?.name} (Level {selectedPatientData?.acuityLevel})</div>
                                    <div><strong>Bed:</strong> {selectedBed}</div>
                                    <div><strong>Nurse:</strong> {availableNurses.find(n => n.id === selectedNurse)?.name}</div>
                                </div>
                            </div>
                        )}

                        {/* Action Buttons */}
                        <div className="flex gap-2 pt-2">
                            <Button
                                onClick={handleAssign}
                                disabled={!selectedPatient || !selectedNurse}
                                className="flex-1 bg-teal-600 hover:bg-teal-700 h-11"
                            >
                                ✅ Assign Patient & Nurse
                            </Button>
                            <Button
                                variant="outline"
                                onClick={() => {
                                    setShowAssignDialog(false)
                                    setSelectedBed(null)
                                    setSelectedPatient('')
                                    setSelectedNurse('')
                                }}
                                className="flex-1 h-11"
                            >
                                Cancel
                            </Button>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </>
    )
}
