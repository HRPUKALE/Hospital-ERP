import { useAuthStore } from '@/store/authStore'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
    User,
    Mail,
    Phone,
    MapPin,
    Briefcase,
    Clock,
    Calendar,
    ShieldCheck,
    Building2,
    Stethoscope
} from 'lucide-react'
import { formatDate } from '@/lib/utils'

// Mock shift data
const ROLE_SHIFTS: Record<string, { shift: string; timing: string; days: string[] }> = {
    'receptionist': {
        shift: 'General Shift',
        timing: '09:00 AM - 05:00 PM',
        days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
    },
    'nurse': {
        shift: 'Rotational Shift (Morning)',
        timing: '07:00 AM - 03:00 PM',
        days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']
    },
    'charge-nurse': {
        shift: 'Rotational Shift (Day)',
        timing: '08:00 AM - 08:00 PM',
        days: ['Mon', 'Tue', 'Wed', 'Thu']
    },
    'doctor': {
        shift: 'Consultation Hours',
        timing: '10:00 AM - 04:00 PM',
        days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']
    },
    'lab-technician': {
        shift: 'Laboratory Shift',
        timing: '08:00 AM - 04:00 PM',
        days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
    },
    'pharmacist': {
        shift: 'Pharmacy Shift',
        timing: '09:00 AM - 06:00 PM',
        days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
    },
    'hospital-admin': {
        shift: 'Admin Shift',
        timing: '09:00 AM - 06:00 PM',
        days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']
    }
}

export function ProfilePage() {
    const user = useAuthStore((state) => state.user)

    if (!user) return null

    // Get shift info or default
    const shiftInfo = ROLE_SHIFTS[user.role] || {
        shift: 'Standard Shift',
        timing: '09:00 AM - 05:00 PM',
        days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']
    }

    // Generate initials for avatar
    const initials = user.name
        ? user.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()
        : 'U'

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            {/* Header Profile Card */}
            <Card className="overflow-hidden border-none shadow-md bg-gradient-to-r from-slate-900 to-slate-800 text-white">
                <CardContent className="p-8">
                    <div className="flex flex-col md:flex-row items-center gap-6">
                        <Avatar className="h-24 w-24 border-4 border-white/20 shadow-xl">
                            <AvatarImage src={`https://api.dicebear.com/7.x/initials/svg?seed=${user.name}`} />
                            <AvatarFallback className="text-2xl font-bold bg-slate-700 text-white">{initials}</AvatarFallback>
                        </Avatar>
                        <div className="text-center md:text-left space-y-2 flex-1">
                            <h1 className="text-3xl font-bold">{user.name}</h1>
                            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 text-slate-300">
                                <Badge variant="secondary" className="capitalize bg-white/20 hover:bg-white/30 text-white border-0">
                                    {user.role.replace('-', ' ')}
                                </Badge>
                                <div className="flex items-center gap-1">
                                    <Mail className="h-4 w-4" />
                                    <span className="text-sm">{user.email}</span>
                                </div>
                                <div className="flex items-center gap-1">
                                    <Building2 className="h-4 w-4" />
                                    <span className="text-sm">Main Campus</span>
                                </div>
                            </div>
                        </div>
                        {/* Quick Stat */}
                        <div className="hidden md:block text-right border-l border-white/20 pl-6">
                            <p className="text-xs text-slate-400 uppercase tracking-widest">Employee ID</p>
                            <p className="text-xl font-mono font-bold mt-1">EMP-{user.id.substring(0, 6).toUpperCase()}</p>
                        </div>
                    </div>
                </CardContent>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Left Column: Personal Info */}
                <div className="md:col-span-1 space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg flex items-center gap-2">
                                <User className="h-5 w-5 text-blue-600" />
                                Personal Details
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-1">
                                <p className="text-xs text-muted-foreground uppercase">Full Name</p>
                                <p className="font-medium">{user.name}</p>
                            </div>
                            <div className="space-y-1">
                                <p className="text-xs text-muted-foreground uppercase">Email Address</p>
                                <p className="font-medium">{user.email}</p>
                            </div>
                            <div className="space-y-1">
                                <p className="text-xs text-muted-foreground uppercase">Phone</p>
                                <p className="font-medium">+91 98765 43210</p>
                            </div>
                            <div className="space-y-1">
                                <p className="text-xs text-muted-foreground uppercase">Address</p>
                                <div className="flex items-start gap-2">
                                    <MapPin className="h-4 w-4 text-slate-400 mt-1" />
                                    <p className="font-medium text-sm">
                                        42, Healthcare Avenue,<br />
                                        Medical District,<br />
                                        Mumbai, MH - 400001
                                    </p>
                                </div>
                            </div>
                            <div className="pt-4 border-t">
                                <p className="text-xs text-muted-foreground mb-2">Account Status</p>
                                <Badge className="bg-green-100 text-green-700 border-green-200 hover:bg-green-100">
                                    <ShieldCheck className="h-3 w-3 mr-1" /> Active
                                </Badge>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Right Column: Work & Schedule */}
                <div className="md:col-span-2 space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg flex items-center gap-2">
                                <Briefcase className="h-5 w-5 text-purple-600" />
                                Role & Schedule
                            </CardTitle>
                            <CardDescription>
                                Your current work assignment and shift timings.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-8">
                                <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
                                    <div className="flex items-center gap-2 mb-2">
                                        <Stethoscope className="h-4 w-4 text-slate-500" />
                                        <span className="text-sm font-semibold text-slate-700">Department</span>
                                    </div>
                                    <p className="text-lg font-bold">General Medicine</p>
                                </div>
                                <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
                                    <div className="flex items-center gap-2 mb-2">
                                        <Briefcase className="h-4 w-4 text-slate-500" />
                                        <span className="text-sm font-semibold text-slate-700">Designation</span>
                                    </div>
                                    <p className="text-lg font-bold capitalize">{user.role.replace('-', ' ')}</p>
                                </div>
                            </div>

                            <div>
                                <h3 className="text-sm font-semibold mb-4 uppercase tracking-wide text-slate-500 flex items-center gap-2">
                                    <Clock className="h-4 w-4" /> Current Shift Config
                                </h3>
                                <div className="bg-slate-50 rounded-xl p-6 border border-slate-200">
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                                        <div>
                                            <p className="text-sm text-slate-500">Shift Name</p>
                                            <p className="text-xl font-bold text-slate-800">{shiftInfo.shift}</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-sm text-slate-500">Timing</p>
                                            <div className="inline-flex items-center px-3 py-1 rounded-full bg-blue-100 text-blue-800 font-mono font-semibold text-sm">
                                                {shiftInfo.timing}
                                            </div>
                                        </div>
                                    </div>

                                    <div>
                                        <p className="text-sm text-slate-500 mb-2">Working Days</p>
                                        <div className="flex flex-wrap gap-2">
                                            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => {
                                                const isWorkDay = shiftInfo.days.includes(day)
                                                return (
                                                    <div
                                                        key={day}
                                                        className={`
                                                    h-10 w-10 rounded-lg flex items-center justify-center text-sm font-medium transition-all
                                                    ${isWorkDay
                                                                ? 'bg-blue-600 text-white shadow-md'
                                                                : 'bg-slate-100 text-slate-400'
                                                            }
                                                `}
                                                    >
                                                        {day[0]}
                                                    </div>
                                                )
                                            })}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg flex items-center gap-2">
                                <Calendar className="h-5 w-5 text-orange-600" />
                                Upcoming Leaves
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-sm text-center py-6 text-muted-foreground bg-slate-50/50 rounded border border-dashed">
                                No upcoming leaves scheduled.
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    )
}
