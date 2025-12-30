import { useState, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Label } from '@/components/ui/label'
import { ArrowLeft, BedDouble, User, CheckCircle2, AlertCircle } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { getMockWards, getMockBeds } from '@/services/mock/wardService'
import { cn } from '@/lib/utils'
import toast from 'react-hot-toast'

interface AdmissionState {
    patientName?: string
    uhuhid?: string
    doctorName?: string
    admissionType?: string
}

export function AdmissionPage() {
    const navigate = useNavigate()
    const location = useLocation()
    const state = location.state as AdmissionState

    // Local state for interactive selection
    const [selectedBed, setSelectedBed] = useState<string | null>(null)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [activeWard, setActiveWard] = useState<string>('ward-1') // Default fallback

    // Mock data fetching
    const { data: wards = [] } = useQuery({
        queryKey: ['wards'], queryFn: async () => {
            await new Promise(r => setTimeout(r, 200)) // fast mock
            return getMockWards()
        }
    })

    const { data: beds = [] } = useQuery({
        queryKey: ['beds'], queryFn: async () => {
            await new Promise(r => setTimeout(r, 200))
            return getMockBeds()
        }
    })

    // Update active ward when data loads if default is invalid
    useEffect(() => {
        if (wards.length > 0 && !wards.find(w => w.id === activeWard)) {
            setActiveWard(wards[0].id)
        }
    }, [wards, activeWard])

    const handleAdmission = async () => {
        if (!selectedBed) return
        setIsSubmitting(true)

        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1500))

        toast.success(`Patient successfully admitted to Bed ${selectedBed}`)
        navigate('/dashboard') // Return to receptionist dashboard
    }

    // Group beds by ward for easier rendering
    const getBedsForWard = (wardId: string) => beds.filter(b => b.wardId === wardId)

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            {/* Header */}
            <div className="flex items-center gap-4">
                <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
                    <ArrowLeft className="h-4 w-4" />
                </Button>
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">IPD Admission</h1>
                    <p className="text-muted-foreground">Select a ward and bed to admit the patient.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

                {/* LEFT: Bed Selection (Main Area) */}
                <div className="lg:col-span-8 space-y-6">
                    <Card className="border-0 shadow-none bg-transparent">
                        <Tabs value={activeWard} onValueChange={setActiveWard} className="w-full">
                            <div className="flex items-center justify-between mb-4">
                                <Label className="text-base font-semibold">Select Ward</Label>
                                <TabsList className="bg-white dark:bg-slate-950 border">
                                    {wards.map(ward => (
                                        <TabsTrigger key={ward.id} value={ward.id}>{ward.name}</TabsTrigger>
                                    ))}
                                </TabsList>
                            </div>

                            {wards.map(ward => {
                                const wardBeds = getBedsForWard(ward.id)
                                const availableCount = wardBeds.filter(b => b.status === 'available').length

                                return (
                                    <TabsContent key={ward.id} value={ward.id} className="mt-0">
                                        <Card>
                                            <CardHeader className="pb-3">
                                                <div className="flex justify-between items-center">
                                                    <div>
                                                        <CardTitle>{ward.name}</CardTitle>
                                                        <CardDescription>{ward.type} • {availableCount} beds available</CardDescription>
                                                    </div>
                                                    <div className="flex gap-2 text-xs">
                                                        <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-green-500" /> Available</span>
                                                        <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-red-500" /> Occupied</span>
                                                    </div>
                                                </div>
                                            </CardHeader>
                                            <CardContent>
                                                <div className="grid grid-cols-4 md:grid-cols-5 gap-4">
                                                    {wardBeds.map(bed => {
                                                        const isAvailable = bed.status === 'available'
                                                        const isSelected = selectedBed === bed.number

                                                        return (
                                                            <button
                                                                key={bed.id}
                                                                disabled={!isAvailable}
                                                                onClick={() => setSelectedBed(bed.number)}
                                                                className={cn(
                                                                    "relative flex flex-col items-center justify-center p-4 rounded-lg border-2 transition-all duration-200",
                                                                    isAvailable
                                                                        ? "hover:border-blue-400 hover:bg-blue-50 cursor-pointer bg-white"
                                                                        : "bg-slate-50 border-slate-100 opacity-60 cursor-not-allowed",
                                                                    isSelected && "border-blue-600 bg-blue-50 ring-2 ring-blue-200 ring-offset-1 z-10",
                                                                    !isAvailable && bed.status === 'occupied' && "bg-red-50 border-red-100 text-red-900"
                                                                )}
                                                            >
                                                                <BedDouble className={cn(
                                                                    "h-6 w-6 mb-2",
                                                                    isAvailable ? "text-slate-600" : "text-slate-400",
                                                                    isSelected && "text-blue-600"
                                                                )} />
                                                                <span className="font-bold text-sm">{bed.number}</span>
                                                                {isSelected && (
                                                                    <div className="absolute -top-2 -right-2 bg-blue-600 text-white rounded-full p-0.5">
                                                                        <CheckCircle2 className="h-3 w-3" />
                                                                    </div>
                                                                )}
                                                                {!isAvailable && (
                                                                    <span className="text-[10px] mt-1 capitalize text-muted-foreground">{bed.status}</span>
                                                                )}
                                                            </button>
                                                        )
                                                    })}
                                                </div>
                                            </CardContent>
                                        </Card>
                                    </TabsContent>
                                )
                            })}
                        </Tabs>
                    </Card>
                </div>

                {/* RIGHT: Patient Context Sidebar */}
                <div className="lg:col-span-4 space-y-6">
                    <Card className="sticky top-6 border-slate-200 shadow-sm overflow-hidden">
                        <div className="bg-slate-50 border-b p-4">
                            <h3 className="font-semibold flex items-center gap-2">
                                <User className="h-4 w-4" /> Admission Details
                            </h3>
                        </div>
                        <CardContent className="p-6 space-y-6">
                            {/* Patient Stub */}
                            <div className="space-y-4">
                                <div className="space-y-1">
                                    <Label className="text-xs text-muted-foreground uppercase">Patient</Label>
                                    <div className="font-medium text-lg">{state?.patientName || 'Rajesh Kumar (Demo)'}</div>
                                    <div className="text-sm text-slate-500">UHID: {state?.uhuhid || 'HOSP-2025-0001'}</div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1">
                                        <Label className="text-xs text-muted-foreground uppercase">Admitting Doctor</Label>
                                        <div className="text-sm font-medium">{state?.doctorName || 'Dr. James Wilson'}</div>
                                    </div>
                                    <div className="space-y-1">
                                        <Label className="text-xs text-muted-foreground uppercase">Dept</Label>
                                        <div className="text-sm font-medium">Cardiology</div>
                                    </div>
                                </div>

                                <div className="space-y-1">
                                    <Label className="text-xs text-muted-foreground uppercase">Type</Label>
                                    <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">
                                        {state?.admissionType?.toUpperCase() || 'PLANNED SURGERY'}
                                    </Badge>
                                </div>
                            </div>

                            <hr className="border-slate-100" />

                            {/* Selected Bed Stub */}
                            <div className={cn(
                                "rounded-lg border p-4 transition-all",
                                selectedBed ? "bg-blue-50 border-blue-200" : "bg-slate-50 border-slate-100"
                            )}>
                                <Label className="text-xs text-muted-foreground uppercase block mb-1">Assigned Bed</Label>
                                {selectedBed ? (
                                    <div className="flex items-center gap-3">
                                        <div className="h-10 w-10 rounded bg-blue-100 flex items-center justify-center text-blue-700">
                                            <BedDouble className="h-5 w-5" />
                                        </div>
                                        <div>
                                            <div className="font-bold text-lg text-blue-900">{selectedBed}</div>
                                            <div className="text-xs text-blue-700">Daily Rate: ₹2,500</div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="flex items-center gap-2 text-slate-400 text-sm">
                                        <AlertCircle className="h-4 w-4" />
                                        <span>Please select a bed from the map.</span>
                                    </div>
                                )}
                            </div>

                            <Button
                                size="lg"
                                className="w-full bg-green-600 hover:bg-green-700 font-semibold shadow-sm"
                                disabled={!selectedBed || isSubmitting}
                                onClick={handleAdmission}
                            >
                                {isSubmitting ? 'Processing Admission...' : 'Confirm Admission'}
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    )
}
