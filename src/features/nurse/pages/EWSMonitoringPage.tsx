import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import {
    AlertTriangle,
    AlertOctagon,
    Activity,
    Heart,
    Thermometer,
    Wind,
    TrendingUp,
    TrendingDown,
    Phone,
    CheckCircle2,
    Clock,
    Search
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'

interface EWSData {
    id: string
    patientName: string
    patientId: string
    bedNumber: string
    nurseAssigned: string

    // Vital Signs
    respiratoryRate: number
    spo2: number
    temperature: number
    systolicBP: number
    heartRate: number
    consciousness: 'Alert' | 'Voice' | 'Pain' | 'Unresponsive'

    // EWS Scores
    respiratoryRateScore: number
    spo2Score: number
    temperatureScore: number
    systolicBPScore: number
    heartRateScore: number
    consciousnessScore: number
    totalScore: number
    alertLevel: 'green' | 'yellow' | 'orange' | 'red'

    // Actions
    lastRecorded: string
    physicianNotified: boolean
    physicianNotifiedAt?: string
    actionTaken?: string
    trend: 'improving' | 'stable' | 'deteriorating'
}

const mockEWSData: EWSData[] = [
    {
        id: 'ews1',
        patientName: 'Viola Cremin',
        patientId: 'PAT-001',
        bedNumber: '304',
        nurseAssigned: 'Sarah Martinez',
        respiratoryRate: 26,
        spo2: 89,
        temperature: 38.5,
        systolicBP: 95,
        heartRate: 115,
        consciousness: 'Voice',
        respiratoryRateScore: 2,
        spo2Score: 3,
        temperatureScore: 1,
        systolicBPScore: 2,
        heartRateScore: 2,
        consciousnessScore: 3,
        totalScore: 13,
        alertLevel: 'red',
        lastRecorded: '10 min ago',
        physicianNotified: true,
        physicianNotifiedAt: '15 min ago',
        actionTaken: 'O2 therapy initiated, MD notified',
        trend: 'deteriorating'
    },
    {
        id: 'ews2',
        patientName: 'Phyllis Ondricka',
        patientId: 'PAT-004',
        bedNumber: '308',
        nurseAssigned: 'Jessica Smith',
        respiratoryRate: 24,
        spo2: 91,
        temperature: 37.8,
        systolicBP: 100,
        heartRate: 105,
        consciousness: 'Alert',
        respiratoryRateScore: 2,
        spo2Score: 2,
        temperatureScore: 1,
        systolicBPScore: 1,
        heartRateScore: 2,
        consciousnessScore: 0,
        totalScore: 8,
        alertLevel: 'red',
        lastRecorded: '5 min ago',
        physicianNotified: false,
        trend: 'stable'
    },
    {
        id: 'ews3',
        patientName: 'Charlie Davis',
        patientId: 'PAT-008',
        bedNumber: '312',
        nurseAssigned: 'David Wilson',
        respiratoryRate: 20,
        spo2: 94,
        temperature: 37.2,
        systolicBP: 125,
        heartRate: 88,
        consciousness: 'Alert',
        respiratoryRateScore: 1,
        spo2Score: 1,
        temperatureScore: 0,
        systolicBPScore: 0,
        heartRateScore: 1,
        consciousnessScore: 0,
        totalScore: 3,
        alertLevel: 'yellow',
        lastRecorded: '20 min ago',
        physicianNotified: false,
        trend: 'improving'
    },
    {
        id: 'ews4',
        patientName: 'Lee Senger',
        patientId: 'PAT-002',
        bedNumber: '305',
        nurseAssigned: 'Sarah Martinez',
        respiratoryRate: 16,
        spo2: 97,
        temperature: 36.8,
        systolicBP: 118,
        heartRate: 75,
        consciousness: 'Alert',
        respiratoryRateScore: 0,
        spo2Score: 0,
        temperatureScore: 0,
        systolicBPScore: 0,
        heartRateScore: 0,
        consciousnessScore: 0,
        totalScore: 0,
        alertLevel: 'green',
        lastRecorded: '30 min ago',
        physicianNotified: false,
        trend: 'stable'
    },
]

export function EWSMonitoringPage() {
    const navigate = useNavigate()
    const [ewsData, setEwsData] = useState<EWSData[]>(mockEWSData)
    const [searchTerm, setSearchTerm] = useState('')
    const [filterLevel, setFilterLevel] = useState<string>('all')

    const criticalCount = ewsData.filter(e => e.totalScore >= 7).length
    const highRiskCount = ewsData.filter(e => e.totalScore >= 5 && e.totalScore < 7).length
    const mediumRiskCount = ewsData.filter(e => e.totalScore >= 3 && e.totalScore < 5).length
    const lowRiskCount = ewsData.filter(e => e.totalScore < 3).length

    const filteredData = ewsData.filter(patient => {
        const matchesSearch = patient.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            patient.bedNumber.includes(searchTerm) ||
            patient.patientId.includes(searchTerm)
        const matchesFilter = filterLevel === 'all' || patient.alertLevel === filterLevel
        return matchesSearch && matchesFilter
    }).sort((a, b) => b.totalScore - a.totalScore)

    const handleNotifyPhysician = (id: string) => {
        setEwsData(prev => prev.map(e =>
            e.id === id
                ? { ...e, physicianNotified: true, physicianNotifiedAt: 'Just now' }
                : e
        ))
        toast.success('Physician notified successfully')
    }

    const getAlertLevelColor = (level: string) => {
        switch (level) {
            case 'red': return 'bg-red-100 text-red-800 border-red-300'
            case 'orange': return 'bg-orange-100 text-orange-800 border-orange-300'
            case 'yellow': return 'bg-yellow-100 text-yellow-800 border-yellow-300'
            case 'green': return 'bg-green-100 text-green-800 border-green-300'
            default: return 'bg-slate-100 text-slate-800 border-slate-300'
        }
    }

    const getAlertLevelText = (score: number) => {
        if (score >= 7) return 'CRITICAL'
        if (score >= 5) return 'HIGH RISK'
        if (score >= 3) return 'MEDIUM RISK'
        return 'LOW RISK'
    }

    return (
        <div className="space-y-6 p-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Early Warning Score (EWS) Monitoring</h1>
                    <p className="text-muted-foreground mt-1">
                        Real-time patient deterioration monitoring and escalation
                    </p>
                </div>
                <Button variant="outline" onClick={() => navigate('/charge-nurse/dashboard')}>
                    Back to Dashboard
                </Button>
            </div>

            {/* Alert Banner */}
            {criticalCount > 0 && (
                <Card className="border-l-4 border-l-red-500 bg-red-50/50 dark:bg-red-950/10">
                    <CardContent className="p-4 flex items-center gap-4">
                        <div className="p-2 bg-red-100 dark:bg-red-900 rounded-full text-red-600 dark:text-red-200">
                            <AlertOctagon className="h-6 w-6 animate-pulse" />
                        </div>
                        <div className="flex-1">
                            <h3 className="font-bold text-red-700 dark:text-red-300">Critical Alert</h3>
                            <p className="text-sm text-red-800 dark:text-red-200">
                                {criticalCount} patient{criticalCount > 1 ? 's' : ''} with EWS ≥ 7 require immediate attention
                            </p>
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Stats Cards */}
            <div className="grid gap-4 md:grid-cols-4">
                <Card className="border-l-4 border-l-red-500">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Critical (≥7)</CardTitle>
                        <AlertOctagon className="h-4 w-4 text-red-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-red-600">{criticalCount}</div>
                        <p className="text-xs text-muted-foreground">Immediate action required</p>
                    </CardContent>
                </Card>

                <Card className="border-l-4 border-l-orange-500">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">High Risk (5-6)</CardTitle>
                        <AlertTriangle className="h-4 w-4 text-orange-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-orange-600">{highRiskCount}</div>
                        <p className="text-xs text-muted-foreground">Urgent monitoring</p>
                    </CardContent>
                </Card>

                <Card className="border-l-4 border-l-yellow-500">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Medium Risk (3-4)</CardTitle>
                        <Activity className="h-4 w-4 text-yellow-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-yellow-600">{mediumRiskCount}</div>
                        <p className="text-xs text-muted-foreground">Increased frequency</p>
                    </CardContent>
                </Card>

                <Card className="border-l-4 border-l-green-500">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Low Risk (0-2)</CardTitle>
                        <CheckCircle2 className="h-4 w-4 text-green-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-green-600">{lowRiskCount}</div>
                        <p className="text-xs text-muted-foreground">Routine monitoring</p>
                    </CardContent>
                </Card>
            </div>

            {/* Filters */}
            <Card>
                <CardHeader>
                    <CardTitle>Patient EWS Monitoring</CardTitle>
                    <CardDescription>Real-time early warning scores for all patients</CardDescription>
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
                        <div className="flex gap-2">
                            <Button
                                variant={filterLevel === 'all' ? 'default' : 'outline'}
                                onClick={() => setFilterLevel('all')}
                                size="sm"
                            >
                                All
                            </Button>
                            <Button
                                variant={filterLevel === 'red' ? 'destructive' : 'outline'}
                                onClick={() => setFilterLevel('red')}
                                size="sm"
                            >
                                Critical
                            </Button>
                            <Button
                                variant={filterLevel === 'orange' ? 'default' : 'outline'}
                                onClick={() => setFilterLevel('orange')}
                                size="sm"
                                className={filterLevel === 'orange' ? 'bg-orange-600 hover:bg-orange-700' : ''}
                            >
                                High
                            </Button>
                            <Button
                                variant={filterLevel === 'yellow' ? 'default' : 'outline'}
                                onClick={() => setFilterLevel('yellow')}
                                size="sm"
                                className={filterLevel === 'yellow' ? 'bg-yellow-600 hover:bg-yellow-700' : ''}
                            >
                                Medium
                            </Button>
                            <Button
                                variant={filterLevel === 'green' ? 'default' : 'outline'}
                                onClick={() => setFilterLevel('green')}
                                size="sm"
                                className={filterLevel === 'green' ? 'bg-green-600 hover:bg-green-700' : ''}
                            >
                                Low
                            </Button>
                        </div>
                    </div>

                    {/* Patient Cards */}
                    <div className="space-y-4">
                        {filteredData.map(patient => (
                            <Card key={patient.id} className={`border-l-4 ${patient.alertLevel === 'red' ? 'border-l-red-500 bg-red-50/30' :
                                    patient.alertLevel === 'orange' ? 'border-l-orange-500 bg-orange-50/30' :
                                        patient.alertLevel === 'yellow' ? 'border-l-yellow-500 bg-yellow-50/30' :
                                            'border-l-green-500'
                                }`}>
                                <CardContent className="p-4">
                                    <div className="flex items-start justify-between mb-4">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-3">
                                                <h3 className="text-lg font-bold">{patient.patientName}</h3>
                                                <Badge className={getAlertLevelColor(patient.alertLevel)}>
                                                    EWS: {patient.totalScore} - {getAlertLevelText(patient.totalScore)}
                                                </Badge>
                                                <Badge variant="outline" className="flex items-center gap-1">
                                                    {patient.trend === 'improving' && <TrendingDown className="h-3 w-3 text-green-600" />}
                                                    {patient.trend === 'deteriorating' && <TrendingUp className="h-3 w-3 text-red-600" />}
                                                    {patient.trend === 'stable' && <Activity className="h-3 w-3 text-blue-600" />}
                                                    {patient.trend}
                                                </Badge>
                                            </div>
                                            <div className="flex gap-4 text-sm text-muted-foreground mt-1">
                                                <span>Bed: {patient.bedNumber}</span>
                                                <span>ID: {patient.patientId}</span>
                                                <span>Nurse: {patient.nurseAssigned}</span>
                                                <span className="flex items-center gap-1">
                                                    <Clock className="h-3 w-3" />
                                                    {patient.lastRecorded}
                                                </span>
                                            </div>
                                        </div>
                                        <div className="flex gap-2">
                                            {!patient.physicianNotified && patient.totalScore >= 5 && (
                                                <Button
                                                    size="sm"
                                                    variant="destructive"
                                                    onClick={() => handleNotifyPhysician(patient.id)}
                                                >
                                                    <Phone className="mr-2 h-4 w-4" />
                                                    Notify Physician
                                                </Button>
                                            )}
                                            {patient.physicianNotified && (
                                                <Badge variant="outline" className="bg-green-50 text-green-700 border-green-300">
                                                    <CheckCircle2 className="mr-1 h-3 w-3" />
                                                    MD Notified {patient.physicianNotifiedAt}
                                                </Badge>
                                            )}
                                        </div>
                                    </div>

                                    {/* Vital Signs Grid */}
                                    <div className="grid grid-cols-6 gap-4 mb-3">
                                        <div className="text-center p-3 bg-white dark:bg-slate-900 rounded-lg border">
                                            <Wind className="h-4 w-4 mx-auto mb-1 text-blue-600" />
                                            <div className="text-xs text-muted-foreground">Resp Rate</div>
                                            <div className="font-bold">{patient.respiratoryRate}</div>
                                            <Badge className="text-xs mt-1" variant={patient.respiratoryRateScore > 0 ? 'destructive' : 'secondary'}>
                                                +{patient.respiratoryRateScore}
                                            </Badge>
                                        </div>

                                        <div className="text-center p-3 bg-white dark:bg-slate-900 rounded-lg border">
                                            <Activity className="h-4 w-4 mx-auto mb-1 text-purple-600" />
                                            <div className="text-xs text-muted-foreground">SpO2</div>
                                            <div className="font-bold">{patient.spo2}%</div>
                                            <Badge className="text-xs mt-1" variant={patient.spo2Score > 0 ? 'destructive' : 'secondary'}>
                                                +{patient.spo2Score}
                                            </Badge>
                                        </div>

                                        <div className="text-center p-3 bg-white dark:bg-slate-900 rounded-lg border">
                                            <Thermometer className="h-4 w-4 mx-auto mb-1 text-orange-600" />
                                            <div className="text-xs text-muted-foreground">Temp</div>
                                            <div className="font-bold">{patient.temperature}°C</div>
                                            <Badge className="text-xs mt-1" variant={patient.temperatureScore > 0 ? 'destructive' : 'secondary'}>
                                                +{patient.temperatureScore}
                                            </Badge>
                                        </div>

                                        <div className="text-center p-3 bg-white dark:bg-slate-900 rounded-lg border">
                                            <Activity className="h-4 w-4 mx-auto mb-1 text-red-600" />
                                            <div className="text-xs text-muted-foreground">BP (Sys)</div>
                                            <div className="font-bold">{patient.systolicBP}</div>
                                            <Badge className="text-xs mt-1" variant={patient.systolicBPScore > 0 ? 'destructive' : 'secondary'}>
                                                +{patient.systolicBPScore}
                                            </Badge>
                                        </div>

                                        <div className="text-center p-3 bg-white dark:bg-slate-900 rounded-lg border">
                                            <Heart className="h-4 w-4 mx-auto mb-1 text-pink-600" />
                                            <div className="text-xs text-muted-foreground">Heart Rate</div>
                                            <div className="font-bold">{patient.heartRate}</div>
                                            <Badge className="text-xs mt-1" variant={patient.heartRateScore > 0 ? 'destructive' : 'secondary'}>
                                                +{patient.heartRateScore}
                                            </Badge>
                                        </div>

                                        <div className="text-center p-3 bg-white dark:bg-slate-900 rounded-lg border">
                                            <Activity className="h-4 w-4 mx-auto mb-1 text-teal-600" />
                                            <div className="text-xs text-muted-foreground">Conscious</div>
                                            <div className="font-bold text-xs">{patient.consciousness}</div>
                                            <Badge className="text-xs mt-1" variant={patient.consciousnessScore > 0 ? 'destructive' : 'secondary'}>
                                                +{patient.consciousnessScore}
                                            </Badge>
                                        </div>
                                    </div>

                                    {/* Action Taken */}
                                    {patient.actionTaken && (
                                        <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg border border-blue-200">
                                            <div className="text-xs font-semibold text-blue-800 dark:text-blue-400 mb-1">Action Taken:</div>
                                            <div className="text-sm text-blue-700 dark:text-blue-300">{patient.actionTaken}</div>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
