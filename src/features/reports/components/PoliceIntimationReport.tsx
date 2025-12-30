import { Patient } from '@/types/patient';
import { formatDate } from '@/lib/utils';
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Printer } from "lucide-react"

// For on-screen display (not PDF for now, to keep it simple and consistent with other views)
interface PoliceIntimationReportProps {
    patient: Patient;
    onPrint?: () => void;
}

export function PoliceIntimationReport({ patient, onPrint }: PoliceIntimationReportProps) {
    if (!patient.isMLC) return <div>Not a Medico-Legal Case</div>;

    return (
        <Card className="max-w-4xl mx-auto my-8 print:shadow-none print:border-none">
            <CardContent className="p-8 space-y-8">
                {/* Header */}
                <div className="text-center space-y-2 border-b pb-6">
                    <h1 className="text-2xl font-bold uppercase tracking-wide">Police Intimation Form</h1>
                    <p className="text-sm font-semibold">Medico-Legal Case (MLC)</p>
                    <p className="text-muted-foreground">To: The Station House Officer, [Local Police Station Name]</p>
                </div>

                {/* Content */}
                <div className="space-y-6">
                    <p>
                        This is to inform you that the following patient has been admitted/treated at
                        <span className="font-bold"> Hospital ERP Generic </span>
                        under Medico-Legal Case category.
                    </p>

                    <div className="grid grid-cols-2 gap-6 p-4 border rounded-lg bg-slate-50 dark:bg-slate-900/50">
                        <div>
                            <span className="text-sm text-muted-foreground block">MLC Number</span>
                            <span className="font-bold text-lg">{patient.mlcNumber}</span>
                        </div>
                        <div>
                            <span className="text-sm text-muted-foreground block">Date & Time of Arrival</span>
                            <span className="font-medium">{formatDate(patient.createdAt)}</span>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <h3 className="font-semibold border-b pb-2">Patient Details</h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <span className="text-sm text-muted-foreground">Full Name:</span>
                                <p className="font-medium">{patient.personalDetails.fullName}</p>
                            </div>
                            <div>
                                <span className="text-sm text-muted-foreground">Age / Gender:</span>
                                <p className="font-medium">{patient.personalDetails.age} Y / {patient.personalDetails.gender}</p>
                            </div>
                            <div>
                                <span className="text-sm text-muted-foreground">Father/Husband Name:</span>
                                <p className="font-medium">{patient.guardianName || 'N/A'} ({patient.guardianRelationship || 'N/A'})</p>
                            </div>
                            <div>
                                <span className="text-sm text-muted-foreground">Address:</span>
                                <p className="font-medium">{patient.contact.address.current.line1}, {patient.contact.address.current.city}</p>
                            </div>
                            <div>
                                <span className="text-sm text-muted-foreground">Brought By:</span>
                                {/* Note: This data might be in emergency records, falling back to N/A if not strictly in Patient type yet, 
                      or assuming it was captured in notes. For now, static text or future enhancement. */}
                                <p className="font-medium">Emergency Admission</p>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <h3 className="font-semibold border-b pb-2">Provisional Diagnosis / Cause of Injury</h3>
                        <div className="min-h-[100px] p-4 border border-dashed rounded bg-slate-50 dark:bg-slate-900/50">
                            {/* This would be populated from EMR/Triage notes */}
                            <p className="italic text-muted-foreground">[To be filled by Attending Medical Officer]</p>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="pt-12 flex justify-between items-end">
                    <div className="text-center">
                        <div className="h-16 mb-2 border-b w-48 mx-auto"></div>
                        <p className="text-sm font-semibold">Signature of Receiver</p>
                        <p className="text-xs text-muted-foreground">Police Station</p>
                    </div>
                    <div className="text-center">
                        <div className="h-16 mb-2 border-b w-48 mx-auto"></div>
                        <p className="text-sm font-semibold">Signature & Seal</p>
                        <p className="text-xs text-muted-foreground">Attending Medical Officer</p>
                    </div>
                </div>

                {/* Print Button (Screen Only) */}
                <div className="flex justify-end pt-8 print:hidden">
                    <Button onClick={onPrint || (() => window.print())}>
                        <Printer className="mr-2 h-4 w-4" />
                        Print Report
                    </Button>
                </div>
            </CardContent>
        </Card>
    )
}
