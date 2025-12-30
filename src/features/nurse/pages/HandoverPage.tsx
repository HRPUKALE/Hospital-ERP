import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { HandoverForm } from '../components/HandoverForm'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
    ClipboardCheck,
    Clock,
    User,
    CheckCircle2,
    FileText,
    ArrowRight,
    ArrowLeft
} from 'lucide-react'

// Mock data - will be replaced with real API
const mockHandovers = [
    {
        id: '1',
        patientName: 'John Doe',
        bedNumber: 'A-101',
        fromNurseName: 'Sarah Johnson',
        toNurseName: 'Current User',
        handoverDate: new Date(Date.now() - 3600000),
        shiftType: 'day' as const,
        situation: '65-year-old male, post-op day 2 following appendectomy.',
        received: false,
    },
    {
        id: '2',
        patientName: 'Mary Smith',
        bedNumber: 'A-102',
        fromNurseName: 'Sarah Johnson',
        toNurseName: 'Current User',
        handoverDate: new Date(Date.now() - 7200000),
        shiftType: 'day' as const,
        situation: '78-year-old female with pneumonia, improving.',
        received: true,
    },
]

export function HandoverPage() {
    const navigate = useNavigate()
    const [activeTab, setActiveTab] = useState('give')
    const [pendingHandovers] = useState(mockHandovers.filter(h => !h.received))
    const [completedHandovers] = useState(mockHandovers.filter(h => h.received))

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center gap-4">
                <Button variant="ghost" size="icon" onClick={() => navigate('/charge-nurse/dashboard')}>
                    <ArrowLeft className="h-6 w-6" />
                </Button>
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Shift Handover</h1>
                    <p className="text-muted-foreground">
                        Document and receive patient handovers using SBAR format
                    </p>
                </div>
            </div>

            {/* Tabs */}
            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
                <TabsList className="grid w-full grid-cols-2 lg:w-[400px]">
                    <TabsTrigger value="give" className="flex items-center gap-2">
                        <FileText className="h-4 w-4" />
                        Give Handover
                    </TabsTrigger>
                    <TabsTrigger value="receive" className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4" />
                        Receive Handover
                        {pendingHandovers.length > 0 && (
                            <Badge variant="destructive" className="ml-2">
                                {pendingHandovers.length}
                            </Badge>
                        )}
                    </TabsTrigger>
                </TabsList>

                {/* Give Handover Tab */}
                <TabsContent value="give" className="space-y-4">
                    <HandoverForm />
                </TabsContent>

                {/* Receive Handover Tab */}
                <TabsContent value="receive" className="space-y-4">
                    {pendingHandovers.length === 0 ? (
                        <Card>
                            <CardContent className="py-12">
                                <div className="text-center text-muted-foreground">
                                    <CheckCircle2 className="h-12 w-12 mx-auto mb-4 opacity-50" />
                                    <p className="text-lg font-medium">No pending handovers</p>
                                    <p className="text-sm">All handovers have been received</p>
                                </div>
                            </CardContent>
                        </Card>
                    ) : (
                        <div className="space-y-4">
                            <Card className="border-l-4 border-l-amber-500">
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <Clock className="h-5 w-5 text-amber-600" />
                                        Pending Handovers ({pendingHandovers.length})
                                    </CardTitle>
                                    <CardDescription>
                                        Review and acknowledge handovers from previous shift
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-3">
                                    {pendingHandovers.map((handover) => (
                                        <Card key={handover.id} className="hover:shadow-md transition-shadow">
                                            <CardContent className="p-4">
                                                <div className="flex items-center justify-between">
                                                    <div className="flex-1">
                                                        <div className="flex items-center gap-3 mb-2">
                                                            <div className="h-10 w-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-700 font-bold">
                                                                {handover.bedNumber}
                                                            </div>
                                                            <div>
                                                                <h3 className="font-semibold">{handover.patientName}</h3>
                                                                <p className="text-sm text-muted-foreground">
                                                                    {handover.situation}
                                                                </p>
                                                            </div>
                                                        </div>
                                                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                                            <div className="flex items-center gap-1">
                                                                <User className="h-3 w-3" />
                                                                <span>From: {handover.fromNurseName}</span>
                                                            </div>
                                                            <div className="flex items-center gap-1">
                                                                <Clock className="h-3 w-3" />
                                                                <span>{new Date(handover.handoverDate).toLocaleTimeString()}</span>
                                                            </div>
                                                            <Badge variant="outline" className="bg-yellow-100 text-yellow-800">
                                                                {handover.shiftType} shift
                                                            </Badge>
                                                        </div>
                                                    </div>
                                                    <div className="flex gap-2">
                                                        <Button size="sm" variant="outline">
                                                            View Details
                                                        </Button>
                                                        <Button size="sm" className="bg-teal-600 hover:bg-teal-700">
                                                            <CheckCircle2 className="mr-2 h-4 w-4" />
                                                            Acknowledge
                                                        </Button>
                                                    </div>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    ))}
                                </CardContent>
                            </Card>

                            {/* Completed Handovers */}
                            {completedHandovers.length > 0 && (
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2">
                                            <CheckCircle2 className="h-5 w-5 text-green-600" />
                                            Received Handovers ({completedHandovers.length})
                                        </CardTitle>
                                        <CardDescription>Previously acknowledged handovers</CardDescription>
                                    </CardHeader>
                                    <CardContent className="space-y-2">
                                        {completedHandovers.map((handover) => (
                                            <div
                                                key={handover.id}
                                                className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-900 rounded-lg"
                                            >
                                                <div className="flex items-center gap-3">
                                                    <div className="h-8 w-8 rounded bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                                                        <CheckCircle2 className="h-4 w-4 text-green-600" />
                                                    </div>
                                                    <div>
                                                        <p className="font-medium text-sm">{handover.patientName}</p>
                                                        <p className="text-xs text-muted-foreground">
                                                            {handover.bedNumber} • {handover.fromNurseName}
                                                        </p>
                                                    </div>
                                                </div>
                                                <Button size="sm" variant="ghost">
                                                    <FileText className="mr-2 h-3 w-3" />
                                                    View
                                                </Button>
                                            </div>
                                        ))}
                                    </CardContent>
                                </Card>
                            )}
                        </div>
                    )}
                </TabsContent>
            </Tabs>
        </div>
    )
}
