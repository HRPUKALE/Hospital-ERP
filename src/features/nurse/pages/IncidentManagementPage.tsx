import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
    AlertTriangle,
    Shield,
    FileText,
    Clock,
    User,
    CheckCircle2,
    XCircle,
    Search,
    Plus,
    Eye
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'

interface IncidentReport {
    id: string
    incidentType: 'fall' | 'medication-error' | 'pressure-ulcer' | 'patient-complaint' | 'equipment-failure' | 'other'
    patientName?: string
    patientId?: string
    bedNumber?: string
    incidentDate: string
    incidentTime: string
    location: string
    description: string
    witnessedBy: string[]
    reportedBy: string
    reportedAt: string
    severity: 'minor' | 'moderate' | 'severe' | 'sentinel'
    status: 'reported' | 'under-review' | 'resolved' | 'closed'
    patientImpact: 'none' | 'minor' | 'moderate' | 'severe'
    physicianNotified: boolean
    familyNotified: boolean
    immediateAction: string
    assignedTo?: string
    rootCause?: string
    preventiveMeasures?: string[]
}

const mockIncidents: IncidentReport[] = [
    {
        id: 'inc001',
        incidentType: 'fall',
        patientName: 'Roy Ferry',
        patientId: 'PAT-003',
        bedNumber: '306',
        incidentDate: '2025-12-30',
        incidentTime: '14:30',
        location: 'Patient Room - Bathroom',
        description: 'Patient found on bathroom floor. Patient attempted to use bathroom without assistance despite fall risk precautions.',
        witnessedBy: ['Sarah Martinez (RN)', 'David Wilson (NA)'],
        reportedBy: 'Sarah Martinez',
        reportedAt: '2025-12-30 14:35',
        severity: 'moderate',
        status: 'reported',
        patientImpact: 'minor',
        physicianNotified: true,
        familyNotified: false,
        immediateAction: 'Patient assisted to bed, vital signs stable, no visible injuries. Neuro checks initiated q15min x 4.',
        assignedTo: 'Charge Nurse'
    },
    {
        id: 'inc002',
        incidentType: 'medication-error',
        patientName: 'Lee Senger',
        patientId: 'PAT-002',
        bedNumber: '305',
        incidentDate: '2025-12-29',
        incidentTime: '09:00',
        location: 'Patient Room',
        description: 'Insulin administered 30 minutes late due to delayed breakfast tray delivery.',
        witnessedBy: ['Jessica Smith (RN)'],
        reportedBy: 'Jessica Smith',
        reportedAt: '2025-12-29 09:30',
        severity: 'minor',
        status: 'under-review',
        patientImpact: 'none',
        physicianNotified: true,
        familyNotified: false,
        immediateAction: 'Blood glucose monitored, physician notified, no adverse effects.',
        assignedTo: 'Quality Team',
        rootCause: 'Dietary delay in meal delivery'
    },
    {
        id: 'inc003',
        incidentType: 'equipment-failure',
        incidentDate: '2025-12-28',
        incidentTime: '22:15',
        location: 'Room 304',
        description: 'IV pump alarm malfunction - pump continued infusion despite occlusion.',
        witnessedBy: ['Night Shift RN'],
        reportedBy: 'Sarah Martinez',
        reportedAt: '2025-12-28 22:20',
        severity: 'moderate',
        status: 'resolved',
        patientImpact: 'none',
        physicianNotified: false,
        familyNotified: false,
        immediateAction: 'IV pump replaced immediately, biomedical engineering notified, equipment tagged out of service.',
        assignedTo: 'Biomedical Engineering',
        rootCause: 'Equipment malfunction - pump sent for repair',
        preventiveMeasures: ['All IV pumps on unit inspected', 'Preventive maintenance schedule reviewed']
    }
]

export function IncidentManagementPage() {
    const navigate = useNavigate()
    const [incidents, setIncidents] = useState<IncidentReport[]>(mockIncidents)
    const [searchTerm, setSearchTerm] = useState('')
    const [filterStatus, setFilterStatus] = useState<string>('all')
    const [filterSeverity, setFilterSeverity] = useState<string>('all')
    const [selectedIncident, setSelectedIncident] = useState<IncidentReport | null>(null)
    const [showDetailDialog, setShowDetailDialog] = useState(false)
    const [showNewIncidentDialog, setShowNewIncidentDialog] = useState(false)

    // Stats
    const totalIncidents = incidents.length
    const pendingReports = incidents.filter(i => i.status === 'reported').length
    const underReview = incidents.filter(i => i.status === 'under-review').length
    const resolved = incidents.filter(i => i.status === 'resolved' || i.status === 'closed').length

    // Filter incidents
    const filteredIncidents = incidents.filter(incident => {
        const matchesSearch = incident.patientName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            incident.bedNumber?.includes(searchTerm) ||
            incident.id.includes(searchTerm)
        const matchesStatus = filterStatus === 'all' || incident.status === filterStatus
        const matchesSeverity = filterSeverity === 'all' || incident.severity === filterSeverity
        return matchesSearch && matchesStatus && matchesSeverity
    }).sort((a, b) => new Date(b.reportedAt).getTime() - new Date(a.reportedAt).getTime())

    const handleViewDetails = (incident: IncidentReport) => {
        setSelectedIncident(incident)
        setShowDetailDialog(true)
    }

    const handleUpdateStatus = (id: string, newStatus: IncidentReport['status']) => {
        setIncidents(prev => prev.map(inc =>
            inc.id === id ? { ...inc, status: newStatus } : inc
        ))
        toast.success(`Incident status updated to ${newStatus}`)
    }

    const getSeverityColor = (severity: string) => {
        switch (severity) {
            case 'sentinel': return 'bg-red-600 text-white'
            case 'severe': return 'bg-red-100 text-red-800 border-red-300'
            case 'moderate': return 'bg-orange-100 text-orange-800 border-orange-300'
            case 'minor': return 'bg-yellow-100 text-yellow-800 border-yellow-300'
            default: return 'bg-slate-100 text-slate-800 border-slate-300'
        }
    }

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'reported': return 'bg-red-100 text-red-800 border-red-300'
            case 'under-review': return 'bg-orange-100 text-orange-800 border-orange-300'
            case 'resolved': return 'bg-green-100 text-green-800 border-green-300'
            case 'closed': return 'bg-slate-100 text-slate-800 border-slate-300'
            default: return 'bg-slate-100 text-slate-800 border-slate-300'
        }
    }

    const getIncidentTypeIcon = (type: string) => {
        switch (type) {
            case 'fall': return <AlertTriangle className="h-4 w-4" />
            case 'medication-error': return <Shield className="h-4 w-4" />
            default: return <FileText className="h-4 w-4" />
        }
    }

    return (
        <div className="space-y-6 p-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Incident Management</h1>
                    <p className="text-muted-foreground mt-1">
                        Track, investigate, and resolve patient safety incidents
                    </p>
                </div>
                <div className="flex gap-2">
                    <Button onClick={() => setShowNewIncidentDialog(true)}>
                        <Plus className="mr-2 h-4 w-4" />
                        New Incident Report
                    </Button>
                    <Button variant="outline" onClick={() => navigate('/charge-nurse/dashboard')}>
                        Back to Dashboard
                    </Button>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid gap-4 md:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Incidents</CardTitle>
                        <FileText className="h-4 w-4 text-blue-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{totalIncidents}</div>
                        <p className="text-xs text-muted-foreground">Last 30 days</p>
                    </CardContent>
                </Card>

                <Card className="border-l-4 border-l-red-500">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Pending Reports</CardTitle>
                        <AlertTriangle className="h-4 w-4 text-red-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-red-600">{pendingReports}</div>
                        <p className="text-xs text-muted-foreground">Require action</p>
                    </CardContent>
                </Card>

                <Card className="border-l-4 border-l-orange-500">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Under Review</CardTitle>
                        <Eye className="h-4 w-4 text-orange-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-orange-600">{underReview}</div>
                        <p className="text-xs text-muted-foreground">In progress</p>
                    </CardContent>
                </Card>

                <Card className="border-l-4 border-l-green-500">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Resolved</CardTitle>
                        <CheckCircle2 className="h-4 w-4 text-green-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-green-600">{resolved}</div>
                        <p className="text-xs text-muted-foreground">Completed</p>
                    </CardContent>
                </Card>
            </div>

            {/* Filters and List */}
            <Card>
                <CardHeader>
                    <CardTitle>Incident Reports</CardTitle>
                    <CardDescription>View and manage all incident reports</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex gap-4 mb-4">
                        <div className="flex-1 relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search by patient, bed, or incident ID..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-10"
                            />
                        </div>
                        <Select value={filterStatus} onValueChange={setFilterStatus}>
                            <SelectTrigger className="w-[180px]">
                                <SelectValue placeholder="Status" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Status</SelectItem>
                                <SelectItem value="reported">Reported</SelectItem>
                                <SelectItem value="under-review">Under Review</SelectItem>
                                <SelectItem value="resolved">Resolved</SelectItem>
                                <SelectItem value="closed">Closed</SelectItem>
                            </SelectContent>
                        </Select>
                        <Select value={filterSeverity} onValueChange={setFilterSeverity}>
                            <SelectTrigger className="w-[180px]">
                                <SelectValue placeholder="Severity" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Severity</SelectItem>
                                <SelectItem value="minor">Minor</SelectItem>
                                <SelectItem value="moderate">Moderate</SelectItem>
                                <SelectItem value="severe">Severe</SelectItem>
                                <SelectItem value="sentinel">Sentinel</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Incident List */}
                    <div className="space-y-3">
                        {filteredIncidents.map(incident => (
                            <Card key={incident.id} className="hover:shadow-md transition-shadow">
                                <CardContent className="p-4">
                                    <div className="flex items-start justify-between">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-3 mb-2">
                                                <div className="p-2 bg-red-100 rounded-lg text-red-600">
                                                    {getIncidentTypeIcon(incident.incidentType)}
                                                </div>
                                                <div>
                                                    <h3 className="font-semibold capitalize">
                                                        {incident.incidentType.replace('-', ' ')}
                                                    </h3>
                                                    <div className="flex gap-2 text-xs text-muted-foreground">
                                                        <span>ID: {incident.id}</span>
                                                        {incident.patientName && <span>• Patient: {incident.patientName}</span>}
                                                        {incident.bedNumber && <span>• Bed: {incident.bedNumber}</span>}
                                                    </div>
                                                </div>
                                            </div>
                                            <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                                                {incident.description}
                                            </p>
                                            <div className="flex flex-wrap gap-2">
                                                <Badge className={getSeverityColor(incident.severity)}>
                                                    {incident.severity}
                                                </Badge>
                                                <Badge className={getStatusColor(incident.status)}>
                                                    {incident.status}
                                                </Badge>
                                                <Badge variant="outline" className="flex items-center gap-1">
                                                    <Clock className="h-3 w-3" />
                                                    {incident.reportedAt}
                                                </Badge>
                                                <Badge variant="outline" className="flex items-center gap-1">
                                                    <User className="h-3 w-3" />
                                                    {incident.reportedBy}
                                                </Badge>
                                                {incident.physicianNotified && (
                                                    <Badge variant="outline" className="bg-blue-50 text-blue-700">
                                                        MD Notified
                                                    </Badge>
                                                )}
                                            </div>
                                        </div>
                                        <div className="flex flex-col gap-2 ml-4">
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                onClick={() => handleViewDetails(incident)}
                                            >
                                                <Eye className="mr-2 h-4 w-4" />
                                                View Details
                                            </Button>
                                            {incident.status === 'reported' && (
                                                <Button
                                                    size="sm"
                                                    onClick={() => handleUpdateStatus(incident.id, 'under-review')}
                                                >
                                                    Start Review
                                                </Button>
                                            )}
                                            {incident.status === 'under-review' && (
                                                <Button
                                                    size="sm"
                                                    className="bg-green-600 hover:bg-green-700"
                                                    onClick={() => handleUpdateStatus(incident.id, 'resolved')}
                                                >
                                                    Mark Resolved
                                                </Button>
                                            )}
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </CardContent>
            </Card>

            {/* Detail Dialog */}
            <Dialog open={showDetailDialog} onOpenChange={setShowDetailDialog}>
                <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>Incident Report Details</DialogTitle>
                        <DialogDescription>
                            Complete incident information and investigation
                        </DialogDescription>
                    </DialogHeader>
                    {selectedIncident && (
                        <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label className="text-sm font-semibold">Incident ID</Label>
                                    <p className="text-sm">{selectedIncident.id}</p>
                                </div>
                                <div>
                                    <Label className="text-sm font-semibold">Type</Label>
                                    <p className="text-sm capitalize">{selectedIncident.incidentType.replace('-', ' ')}</p>
                                </div>
                                <div>
                                    <Label className="text-sm font-semibold">Date & Time</Label>
                                    <p className="text-sm">{selectedIncident.incidentDate} at {selectedIncident.incidentTime}</p>
                                </div>
                                <div>
                                    <Label className="text-sm font-semibold">Location</Label>
                                    <p className="text-sm">{selectedIncident.location}</p>
                                </div>
                                {selectedIncident.patientName && (
                                    <>
                                        <div>
                                            <Label className="text-sm font-semibold">Patient</Label>
                                            <p className="text-sm">{selectedIncident.patientName}</p>
                                        </div>
                                        <div>
                                            <Label className="text-sm font-semibold">Bed Number</Label>
                                            <p className="text-sm">{selectedIncident.bedNumber}</p>
                                        </div>
                                    </>
                                )}
                            </div>

                            <div>
                                <Label className="text-sm font-semibold">Description</Label>
                                <p className="text-sm mt-1 p-3 bg-slate-50 rounded-lg">{selectedIncident.description}</p>
                            </div>

                            <div>
                                <Label className="text-sm font-semibold">Immediate Action Taken</Label>
                                <p className="text-sm mt-1 p-3 bg-blue-50 rounded-lg">{selectedIncident.immediateAction}</p>
                            </div>

                            {selectedIncident.rootCause && (
                                <div>
                                    <Label className="text-sm font-semibold">Root Cause</Label>
                                    <p className="text-sm mt-1 p-3 bg-orange-50 rounded-lg">{selectedIncident.rootCause}</p>
                                </div>
                            )}

                            {selectedIncident.preventiveMeasures && selectedIncident.preventiveMeasures.length > 0 && (
                                <div>
                                    <Label className="text-sm font-semibold">Preventive Measures</Label>
                                    <ul className="list-disc list-inside text-sm mt-1 p-3 bg-green-50 rounded-lg space-y-1">
                                        {selectedIncident.preventiveMeasures.map((measure, idx) => (
                                            <li key={idx}>{measure}</li>
                                        ))}
                                    </ul>
                                </div>
                            )}

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label className="text-sm font-semibold">Severity</Label>
                                    <Badge className={`${getSeverityColor(selectedIncident.severity)} mt-1`}>
                                        {selectedIncident.severity}
                                    </Badge>
                                </div>
                                <div>
                                    <Label className="text-sm font-semibold">Status</Label>
                                    <Badge className={`${getStatusColor(selectedIncident.status)} mt-1`}>
                                        {selectedIncident.status}
                                    </Badge>
                                </div>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    )
}
