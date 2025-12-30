import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'

interface VitalRecord {
    id: string
    timestamp: Date
    recordedBy: string
    systolicBP: number
    diastolicBP: number
    pulse: number
    temperature: number
    spO2: number
    respiratoryRate: number
    consciousness: string
}

const mockVitalHistory: VitalRecord[] = [
    {
        id: 'v1',
        timestamp: new Date(Date.now() - 1000 * 60 * 30), // 30 mins ago
        recordedBy: 'Nurse Practitioner',
        systolicBP: 122,
        diastolicBP: 82,
        pulse: 78,
        temperature: 36.8,
        spO2: 98,
        respiratoryRate: 16,
        consciousness: 'Alert'
    },
    {
        id: 'v2',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 4), // 4 hours ago
        recordedBy: 'Charge Nurse',
        systolicBP: 118,
        diastolicBP: 80,
        pulse: 72,
        temperature: 37.0,
        spO2: 99,
        respiratoryRate: 18,
        consciousness: 'Alert'
    },
    {
        id: 'v3',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 8), // 8 hours ago
        recordedBy: 'Nurse Practitioner',
        systolicBP: 125,
        diastolicBP: 85,
        pulse: 82,
        temperature: 37.2,
        spO2: 97,
        respiratoryRate: 20,
        consciousness: 'Alert'
    },
    {
        id: 'v4',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 12), // 12 hours ago
        recordedBy: 'Night Shift Nurse',
        systolicBP: 115,
        diastolicBP: 75,
        pulse: 68,
        temperature: 36.6,
        spO2: 98,
        respiratoryRate: 14,
        consciousness: 'Sleep'
    }
]

interface VitalSignsHistoryProps {
    patientId?: string
}

export function VitalSignsHistory({ patientId }: VitalSignsHistoryProps) {
    // In a real app, use patientId to fetch specific history
    const records = mockVitalHistory

    return (
        <Card>
            <CardHeader>
                <CardTitle>Vital Signs History</CardTitle>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Time</TableHead>
                            <TableHead>BP (mmHg)</TableHead>
                            <TableHead>Pulse (bpm)</TableHead>
                            <TableHead>Temp (°C)</TableHead>
                            <TableHead>SpO2 (%)</TableHead>
                            <TableHead>Resp (/min)</TableHead>
                            <TableHead>Recorded By</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {records.map((record) => (
                            <TableRow key={record.id}>
                                <TableCell className="font-medium">
                                    {record.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    <div className="text-xs text-muted-foreground">{record.timestamp.toLocaleDateString()}</div>
                                </TableCell>
                                <TableCell>
                                    <span className={record.systolicBP > 140 ? "text-red-500 font-bold" : ""}>
                                        {record.systolicBP}/{record.diastolicBP}
                                    </span>
                                </TableCell>
                                <TableCell>{record.pulse}</TableCell>
                                <TableCell>{record.temperature}</TableCell>
                                <TableCell>
                                    <span className={record.spO2 < 95 ? "text-orange-500 font-bold" : ""}>
                                        {record.spO2}%
                                    </span>
                                </TableCell>
                                <TableCell>{record.respiratoryRate}</TableCell>
                                <TableCell>{record.recordedBy}</TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    )
}
