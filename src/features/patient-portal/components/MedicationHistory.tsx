import { useQuery } from '@tanstack/react-query'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { getDispensingRecordsByPatient } from '@/services/mock/dispensingService'
import { Pill, RefreshCw, Calendar, User, FileText } from 'lucide-react'
import { useAuthStore } from '@/store/authStore'

export function MedicationHistory() {
    const user = useAuthStore((state) => state.user)

    const { data: records = [], isLoading } = useQuery({
        queryKey: ['medication-history', user?.id],
        queryFn: async () => {
            await new Promise(resolve => setTimeout(resolve, 500))
            // In real app, would use user?.id. For demo, using 'patient-1'
            return getDispensingRecordsByPatient('patient-1')
        },
        enabled: !!user
    })

    if (isLoading) {
        return (
            <Card>
                <CardContent className="py-8">
                    <div className="text-center text-muted-foreground">Loading medication history...</div>
                </CardContent>
            </Card>
        )
    }

    if (records.length === 0) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Pill className="h-5 w-5" />
                        Medication History
                    </CardTitle>
                    <CardDescription>Your dispensed medication records</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="text-center py-8 text-muted-foreground">
                        <Pill className="h-12 w-12 mx-auto mb-3 opacity-20" />
                        <p>No medication history found</p>
                    </div>
                </CardContent>
            </Card>
        )
    }

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Pill className="h-5 w-5" />
                        Medication History
                    </CardTitle>
                    <CardDescription>
                        Complete record of all medications dispensed to you
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    {records.map((record, index) => (
                        <div key={record.id}>
                            <div className="space-y-4">
                                {/* Header */}
                                <div className="flex items-start justify-between">
                                    <div className="space-y-1">
                                        <div className="flex items-center gap-2">
                                            <Calendar className="h-4 w-4 text-muted-foreground" />
                                            <span className="font-medium">
                                                {new Date(record.dispensedAt).toLocaleDateString('en-US', {
                                                    year: 'numeric',
                                                    month: 'long',
                                                    day: 'numeric'
                                                })}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                            <User className="h-3 w-3" />
                                            <span>Dispensed by {record.dispensedBy}</span>
                                        </div>
                                    </div>
                                    <Badge variant="outline" className="text-xs">
                                        {record.id}
                                    </Badge>
                                </div>

                                {/* Medications */}
                                <div className="space-y-3">
                                    {record.medications.map((med, medIndex) => (
                                        <div
                                            key={medIndex}
                                            className={`p-4 rounded-lg border ${med.substituted
                                                ? 'bg-orange-50 border-orange-200'
                                                : 'bg-muted/30'
                                                }`}
                                        >
                                            <div className="flex items-start justify-between gap-4">
                                                <div className="flex-1">
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <Pill className="h-4 w-4 text-primary" />
                                                        <span className="font-semibold">{med.dispensed}</span>
                                                    </div>
                                                    <p className="text-sm text-muted-foreground">
                                                        Quantity: {med.quantity}
                                                    </p>

                                                    {/* Show substitution info */}
                                                    {med.substituted && (
                                                        <div className="mt-3 space-y-1">
                                                            <div className="flex items-center gap-2">
                                                                <RefreshCw className="h-3 w-3 text-orange-600" />
                                                                <span className="text-xs font-medium text-orange-900">
                                                                    Therapeutic Substitution
                                                                </span>
                                                            </div>
                                                            <p className="text-xs text-muted-foreground">
                                                                <strong>Original prescription:</strong> {med.original}
                                                            </p>
                                                            {med.reason && (
                                                                <p className="text-xs text-muted-foreground">
                                                                    <strong>Reason:</strong> {med.reason}
                                                                </p>
                                                            )}
                                                        </div>
                                                    )}
                                                </div>

                                                {med.substituted && (
                                                    <Badge variant="outline" className="text-orange-600 border-orange-200">
                                                        <RefreshCw className="h-3 w-3 mr-1" />
                                                        Substituted
                                                    </Badge>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                {/* Counseling Notes */}
                                {record.counselingNotes && (
                                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                                        <div className="flex items-start gap-2">
                                            <FileText className="h-4 w-4 text-blue-600 mt-0.5" />
                                            <div className="flex-1">
                                                <p className="text-sm font-medium text-blue-900 mb-1">
                                                    Pharmacist Instructions
                                                </p>
                                                <p className="text-sm text-blue-800">
                                                    {record.counselingNotes}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Separator between records */}
                            {index < records.length - 1 && <Separator className="my-6" />}
                        </div>
                    ))}
                </CardContent>
            </Card>

            {/* Summary Card */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-base">Summary</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                            <p className="text-muted-foreground">Total Dispensing Events</p>
                            <p className="text-2xl font-bold">{records.length}</p>
                        </div>
                        <div>
                            <p className="text-muted-foreground">Total Medications</p>
                            <p className="text-2xl font-bold">
                                {records.reduce((sum, r) => sum + r.medications.length, 0)}
                            </p>
                        </div>
                        <div>
                            <p className="text-muted-foreground">Substitutions</p>
                            <p className="text-2xl font-bold text-orange-600">
                                {records.reduce((sum, r) =>
                                    sum + r.medications.filter(m => m.substituted).length, 0
                                )}
                            </p>
                        </div>
                        <div>
                            <p className="text-muted-foreground">Last Dispensed</p>
                            <p className="text-sm font-medium">
                                {records.length > 0 && records[0]
                                    ? new Date(records[0].dispensedAt).toLocaleDateString()
                                    : 'N/A'
                                }
                            </p>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
