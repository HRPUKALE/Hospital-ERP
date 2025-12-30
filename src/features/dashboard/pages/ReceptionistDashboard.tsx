import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Input } from '@/components/ui/input'
import { getMockAppointments } from '@/services/mock/appointmentData'
import { formatCurrency } from '@/lib/utils'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import {
  Users,
  UserPlus,
  CalendarDays,
  CreditCard,
  Clock,
  Search,
  Phone,
  FileText,
  Stethoscope,
  AlertCircle,
  Megaphone,
  BedDouble,
  Wallet
} from 'lucide-react'

// Types
interface DashboardStats {
  waiting: number;
  registered: number;
  appointments: number;
  revenue: number;
  activeDoctors: number;
  beds: { available: number; total: number; icu: number };
}

interface DashboardData {
  stats: DashboardStats;
  queue: any[];
  doctors: any[];
  notices: any[];
  todayAppointments: any[];
}

// Enhanced Mock Data Generator
const getReceptionistDashboardData = async (): Promise<DashboardData> => {
  await new Promise(resolve => setTimeout(resolve, 500))

  const allAppointments = getMockAppointments()
  const todayAppointments = allAppointments.slice(0, 8).map(apt => ({
    ...apt,
    status: Math.random() > 0.5 ? 'Confirmed' : 'Checked In'
  }))

  return {
    stats: {
      waiting: 12,
      registered: 45,
      appointments: 78,
      revenue: 145000,
      activeDoctors: 18,
      beds: { available: 12, total: 50, icu: 2 }
    },
    queue: [
      { id: 1, name: 'Rajesh Kumar', token: 'A-101', dept: 'General Medicine', status: 'waiting', time: '10:00 AM' },
      { id: 2, name: 'Priya Singh', token: 'A-102', dept: 'Gynaecology', status: 'waiting', time: '10:15 AM' },
      { id: 3, name: 'Amit Shah', token: 'B-005', dept: 'Orthopaedics', status: 'in-progress', time: '10:20 AM' },
      { id: 4, name: 'Suresh Raina', token: 'A-103', dept: 'General Medicine', status: 'waiting', time: '10:30 AM' },
      { id: 5, name: 'Meera Reddy', token: 'C-012', dept: 'Pediatrics', status: 'waiting', time: '10:45 AM' },
    ],
    doctors: [
      { id: 1, name: 'Dr. James Wilson', dept: 'Cardiology', status: 'Available', room: '201' },
      { id: 2, name: 'Dr. Maria Garcia', dept: 'General Medicine', status: 'Busy', room: '104' },
      { id: 3, name: 'Dr. William Brown', dept: 'Orthopaedics', status: 'Available', room: '305' },
      { id: 4, name: 'Dr. Jennifer Lee', dept: 'Pediatrics', status: 'On Break', room: '112' },
      { id: 5, name: 'Dr. Chris Davis', dept: 'Neurology', status: 'Available', room: '402' },
    ],
    notices: [
      { id: 1, title: 'Server Maintenance', desc: 'Tonight at 11 PM', type: 'alert' },
      { id: 2, title: 'Dr. A. Kumar', desc: 'Running 30 mins late', type: 'info' }
    ],
    todayAppointments
  }
}

export function ReceptionistDashboard() {
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)
  const [activeTab, setActiveTab] = useState('queue')

  const { data, isLoading } = useQuery({
    queryKey: ['receptionist-dashboard-v3'],
    queryFn: getReceptionistDashboardData,
  })

  const getGreeting = () => {
    const hour = new Date().getHours()
    if (hour < 12) return 'Good Morning'
    if (hour < 18) return 'Good Afternoon'
    return 'Good Evening'
  }

  if (isLoading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-muted-foreground animate-pulse">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  const stats = data?.stats || {
    waiting: 0,
    registered: 0,
    appointments: 0,
    revenue: 0,
    activeDoctors: 0,
    beds: { available: 0, total: 0, icu: 0 }
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-20">

      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            {getGreeting()}, {user?.name?.split(' ')[0] || 'Reception'}
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">Main Hall • Shift A (08:00 - 16:00)</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <ShiftHandoverDialog revenue={stats.revenue} />
          <Button className="bg-orange-600 hover:bg-orange-700 text-white shadow-lg shadow-orange-200/50 dark:shadow-none transition-all hover:scale-105" onClick={() => navigate('/patients/register')}>
            <UserPlus className="mr-2 h-4 w-4" />
            New Registration
          </Button>
        </div>
      </div>

      {/* Search Bar - Prominent */}
      <div className="relative max-w-2xl">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
          <Search className="h-5 w-5 text-muted-foreground" />
        </div>
        <Input
          type="text"
          className="pl-12 h-14 text-base rounded-2xl shadow-sm border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 focus-visible:ring-orange-500"
          placeholder="Search Patient by Name, UHID, Mobile Number or Aadhaar..."
        />
        <div className="absolute inset-y-0 right-2 flex items-center">
          <Badge variant="secondary" className="hidden sm:flex rounded-lg px-2 text-xs font-normal text-muted-foreground">
            Press / to search
          </Badge>
        </div>
      </div>

      {/* KPI Stats */}
      <div className="grid gap-4 grid-cols-2 md:grid-cols-4 lg:grid-cols-5">
        <StatsCard
          title="Waiting Room"
          value={stats.waiting}
          icon={Users}
          color="orange"
          subtitle="Currently seated"
        />
        <StatsCard
          title="Physicians"
          value={stats.activeDoctors}
          icon={Stethoscope}
          color="blue"
          subtitle="Active now"
        />
        <StatsCard
          title="Bed Availability"
          value={`${stats.beds.available} / ${stats.beds.total}`}
          icon={BedDouble}
          color="indigo"
          subtitle={`${stats.beds.icu} ICU Beds Free`}
        />
        <StatsCard
          title="Scheduled"
          value={stats.appointments}
          icon={CalendarDays}
          color="purple"
          subtitle="Appointments today"
        />
        <StatsCard
          title="Collections"
          value={formatCurrency(stats.revenue)}
          icon={CreditCard}
          color="emerald"
          subtitle="Cash flow"
        />
      </div>

      <div className="grid gap-6 md:grid-cols-12">

        {/* Main Content Area: Queue & Appointments */}
        <div className="md:col-span-8 flex flex-col gap-6">
          <Card className="border-slate-200 dark:border-slate-800 shadow-md flex-1">
            <CardHeader className="pb-2">
              <Tabs value={activeTab} className="w-full" onValueChange={setActiveTab}>
                <div className="flex items-center justify-between mb-4">
                  <div className='flex gap-2 items-center'>
                    <CardTitle>Patient Flow</CardTitle>
                    <Badge variant="secondary" className="ml-2 font-normal rounded-full">{activeTab === 'queue' ? (data?.queue?.length || 0) : (data?.todayAppointments?.length || 0)} Active</Badge>
                  </div>
                  <TabsList className="grid w-[240px] grid-cols-2 bg-slate-100 dark:bg-slate-900">
                    <TabsTrigger value="queue">Live Queue</TabsTrigger>
                    <TabsTrigger value="appointments">Appointments</TabsTrigger>
                  </TabsList>
                </div>

                <TabsContent value="queue" className="mt-0">
                  <div className="rounded-md border border-slate-100 dark:border-slate-800">
                    <div className="grid grid-cols-12 gap-4 p-3 bg-slate-50/50 dark:bg-slate-900/50 text-xs font-medium text-slate-500 uppercase tracking-wider">
                      <div className="col-span-2 text-center">Token</div>
                      <div className="col-span-4">Patient Details</div>
                      <div className="col-span-3">Department</div>
                      <div className="col-span-3 text-right">Status</div>
                    </div>
                    <ScrollArea className="h-[400px]">
                      <div className="divide-y divide-slate-100 dark:divide-slate-800">
                        {data?.queue?.map((item) => (
                          <div key={item.id} className="grid grid-cols-12 gap-4 p-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors items-center group cursor-pointer">
                            <div className="col-span-2 flex justify-center">
                              <div className="h-10 w-10 rounded-full bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center font-bold text-slate-700 dark:text-slate-300 group-hover:border-orange-200 group-hover:text-orange-600 transition-colors">
                                {item.token.split('-')[1]}
                              </div>
                            </div>
                            <div className="col-span-4">
                              <p className="font-semibold text-sm text-slate-900 dark:text-slate-100">{item.name}</p>
                              <p className="text-xs text-muted-foreground flex items-center gap-1">
                                <Clock className="w-3 h-3" /> Check-in: {item.time}
                              </p>
                            </div>
                            <div className="col-span-3">
                              <Badge variant="outline" className="font-normal bg-slate-50 text-slate-600 border-slate-200">
                                {item.dept}
                              </Badge>
                            </div>
                            <div className="col-span-3 flex justify-end">
                              <StatusBadge status={item.status} />
                            </div>
                          </div>
                        ))}
                      </div>
                    </ScrollArea>
                  </div>
                </TabsContent>

                <TabsContent value="appointments" className="mt-0">
                  <div className="rounded-md border border-slate-100 dark:border-slate-800">
                    <div className="grid grid-cols-12 gap-4 p-3 bg-slate-50/50 dark:bg-slate-900/50 text-xs font-medium text-slate-500 uppercase tracking-wider">
                      <div className="col-span-2">Time</div>
                      <div className="col-span-4">Patient</div>
                      <div className="col-span-3">Doctor</div>
                      <div className="col-span-3 text-right">Action</div>
                    </div>
                    <ScrollArea className="h-[400px]">
                      <div className="divide-y divide-slate-100 dark:divide-slate-800">
                        {data?.todayAppointments?.map((apt) => (
                          <div key={apt.id} className="grid grid-cols-12 gap-4 p-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors items-center">
                            <div className="col-span-2">
                              <span className="text-sm font-medium font-mono text-slate-600 bg-slate-100 px-2 py-1 rounded">
                                {apt.appointmentTime}
                              </span>
                            </div>
                            <div className="col-span-4">
                              <p className="font-semibold text-sm">{apt.patientName}</p>
                              <p className="text-xs text-muted-foreground">{apt.reason}</p>
                            </div>
                            <div className="col-span-3 text-sm text-slate-600">
                              {apt.doctorName}
                            </div>
                            <div className="col-span-3 flex justify-end gap-2">
                              <Button size="sm" variant={apt.status === 'Checked In' ? 'secondary' : 'default'} className="h-7 text-xs">
                                {apt.status === 'Checked In' ? 'In Lobby' : 'Check In'}
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </ScrollArea>
                  </div>
                </TabsContent>
              </Tabs>
            </CardHeader>
          </Card>
        </div>

        {/* Right Sidebar: Actions & Info */}
        <div className="md:col-span-4 space-y-6">

          {/* Quick Actions Grid */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-3">
              <ActionButton icon={UserPlus} label="Register" color="text-blue-600" bg="bg-blue-50" onClick={() => navigate('/patients/register')} />
              <ActionButton icon={FileText} label="Pay Bill" color="text-green-600" bg="bg-green-50" onClick={() => navigate('/billing')} />

              <AdmissionDialog />
              <VisitorPassDialog />
              <EmergencyTriageDialog />

            </CardContent>
          </Card>

          {/* Doctor Status */}
          <Card>
            <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">Doctor Availability</CardTitle>
                <Badge variant="outline" className="text-xs">Live</Badge>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <ScrollArea className="h-[250px]">
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {data?.doctors?.map((doc) => (
                    <div key={doc.id} className="flex items-center justify-between p-3 hover:bg-slate-50 dark:hover:bg-slate-800/50">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-8 w-8 bg-slate-100 border border-slate-200">
                          <AvatarFallback className="text-xs">{doc.name.split(' ').map((n: string) => n[0]).join('').slice(1, 3)}</AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="text-sm font-medium leading-none">{doc.name}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">{doc.dept} • Rm {doc.room}</p>
                        </div>
                      </div>
                      <div className="flex items-center">
                        <span className={`h-2.5 w-2.5 rounded-full mr-2 ${doc.status === 'Available' ? 'bg-green-500' :
                          doc.status === 'Busy' ? 'bg-red-500' : 'bg-amber-500'
                          }`} />
                        <span className="text-xs text-slate-500 font-medium">{doc.status}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>

          {/* Notices */}
          <Card className="bg-yellow-50/50 dark:bg-yellow-900/10 border-yellow-200 dark:border-yellow-900">
            <CardHeader className="py-3">
              <div className="flex items-center gap-2">
                <Megaphone className="h-4 w-4 text-yellow-600" />
                <CardTitle className="text-sm font-medium text-yellow-800 dark:text-yellow-500">Notice Board</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="pb-3 pt-0">
              <ul className="space-y-2">
                {data?.notices?.map((notice) => (
                  <li key={notice.id} className="text-sm bg-white dark:bg-slate-900 p-2 rounded border border-yellow-100 dark:border-yellow-900/50 shadow-sm">
                    <span className="font-semibold block text-slate-800 dark:text-slate-200">{notice.title}</span>
                    <span className="text-slate-500 dark:text-slate-400 text-xs">{notice.desc}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

        </div>
      </div>
    </div>
  )
}

// ----------------------------------------------------------------------------
// Subcomponents & Dialogs
// ----------------------------------------------------------------------------

function StatsCard({ title, value, icon: Icon, color, subtitle }: any) {
  const colorStyles = {
    orange: 'text-orange-600 bg-orange-50 dark:bg-orange-900/20',
    blue: 'text-blue-600 bg-blue-50 dark:bg-blue-900/20',
    indigo: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-900/20',
    purple: 'text-purple-600 bg-purple-50 dark:bg-purple-900/20',
    emerald: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20',
  }

  return (
    <Card className="shadow-sm hover:shadow-md transition-all duration-200 border-slate-200 dark:border-slate-800">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">
          {title}
        </CardTitle>
        <div className={`p-2 rounded-lg ${colorStyles[color as keyof typeof colorStyles]}`}>
          <Icon className="h-4 w-4" />
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold text-slate-900 dark:text-slate-100">{value}</div>
        <p className="text-xs text-muted-foreground mt-1">
          {subtitle}
        </p>
      </CardContent>
    </Card>
  )
}

function ActionButton({ icon: Icon, label, color, bg, onClick, className }: any) {
  return (
    <Button
      variant="outline"
      className={`h-auto py-4 flex flex-col gap-2 hover:bg-slate-50 border-slate-200 dark:border-slate-800 ${className}`}
      onClick={onClick}
    >
      <div className={`p-2 rounded-full ${bg} ${color}`}>
        <Icon className="h-5 w-5" />
      </div>
      <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{label}</span>
    </Button>
  )
}

function StatusBadge({ status }: { status: string }) {
  const styles = {
    'waiting': 'bg-slate-100 text-slate-700 border-slate-200',
    'in-progress': 'bg-blue-50 text-blue-700 border-blue-200',
    'completed': 'bg-green-50 text-green-700 border-green-200'
  }

  const labels = {
    'waiting': 'In Queue',
    'in-progress': 'Consulting',
    'completed': 'Done'
  }

  return (
    <Badge variant="outline" className={`font-medium ${styles[status as keyof typeof styles] || styles['waiting']}`}>
      {labels[status as keyof typeof labels] || status}
    </Badge>
  )
}

function ShiftHandoverDialog({ revenue }: { revenue: number }) {
  const [open, setOpen] = useState(false)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="hidden md:flex">
          <Wallet className="mr-2 h-4 w-4" />
          End Shift
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Shift Handover</DialogTitle>
          <DialogDescription>
            Tally your cash collection and close your shift.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-100">
              <span className="text-xs text-emerald-600 block">System Total</span>
              <span className="text-xl font-bold text-emerald-700">{formatCurrency(revenue || 0)}</span>
            </div>
            <div className="p-4 rounded-lg bg-slate-50 border border-slate-100">
              <span className="text-xs text-slate-600 block">Pending Bills</span>
              <span className="text-xl font-bold text-slate-700">3</span>
            </div>
          </div>
          <div className="space-y-2">
            <Label>Cash in Hand</Label>
            <Input type="number" placeholder="Enter amount counted" />
          </div>
          <div className="space-y-2">
            <Label>Handover Notes</Label>
            <Input placeholder="E.g. Cash handed to Mr. Sharma" />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={() => setOpen(false)} className="bg-emerald-600 hover:bg-emerald-700">Confirm & Logout</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function AdmissionDialog() {
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  const [admType, setAdmType] = useState('planned')

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          className="h-auto py-4 flex flex-col gap-2 hover:bg-red-50 border-slate-200 dark:border-slate-800"
        >
          <div className="p-2 rounded-full bg-red-50 text-red-600">
            <BedDouble className="h-5 w-5" />
          </div>
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Admit</span>
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Initiate Patient Admission</DialogTitle>
          <DialogDescription>
            Start the IPD admission process.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="space-y-2">
            <Label>Patient Name / UHID</Label>
            <Input placeholder="Enter Name or Scan UHID Card" />
          </div>
          <div className="space-y-2">
            <Label>Admission Type</Label>
            <Select value={admType} onValueChange={setAdmType}>
              <SelectTrigger>
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="planned">Planned Surgery</SelectItem>
                <SelectItem value="obs">Observation (Day Care)</SelectItem>
                <SelectItem value="emergency">Emergency Ward</SelectItem>
                <SelectItem value="maternity">Maternity</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Referred By</Label>
            <Select defaultValue="doc1" onValueChange={() => { }}>
              <SelectTrigger>
                <SelectValue placeholder="Select Doctor" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="doc1">Dr. James Wilson</SelectItem>
                <SelectItem value="doc2">Dr. Maria Garcia</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={() => {
            setOpen(false)
            navigate('/ipd/admission')
          }}>Proceed to Bed Allotment</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function EmergencyTriageDialog() {
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  const [priority, setPriority] = useState('red')

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          className="h-auto py-4 flex flex-col gap-2 hover:bg-rose-50 border-rose-200 dark:border-rose-900 col-span-2"
        >
          <div className="p-2 rounded-full bg-rose-100 text-rose-600">
            <AlertCircle className="h-5 w-5" />
          </div>
          <span className="text-xs font-semibold text-rose-700">Emergency</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="text-rose-600 flex items-center gap-2">
            <AlertCircle className="h-5 w-5" />
            Emergency Triage
          </DialogTitle>
          <DialogDescription>
            Quick registration for critical patients. Minimal details required.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="triage-name">Patient Name</Label>
              <Input id="triage-name" placeholder="Unknown if unspecified" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="triage-age">Approx Age</Label>
              <Input id="triage-age" placeholder="Age" />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Priority Level</Label>
            <Select value={priority} onValueChange={setPriority}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select priority" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="red">Red - Immediate (Life Threatening)</SelectItem>
                <SelectItem value="yellow">Yellow - Urgent</SelectItem>
                <SelectItem value="green">Green - Standard</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Chief Complaint</Label>
            <Input placeholder="E.g. Chest pain, Accident, Breathing difficulty" />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
          <Button className="bg-rose-600 hover:bg-rose-700" onClick={() => {
            setOpen(false)
            navigate('/ipd/admission') // Simulate redirect to admission
          }}>
            Create Emergency Ticket
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function VisitorPassDialog() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [patient, setPatient] = useState<{ name: string, ipdId: string, bed: string } | null>(null)
  const [duration, setDuration] = useState('2')

  // Mock search logic
  const mockIPDPatients = [
    { name: 'Rajesh Kumar', ipdId: 'IPD-2024-001', bed: 'ICU-01' },
    { name: 'Priya Sharma', ipdId: 'IPD-2024-045', bed: 'GEN-204' },
    { name: 'Amit Bachhan', ipdId: 'IPD-2024-112', bed: 'PVT-305' },
  ]

  const searchResults = query.length > 2
    ? mockIPDPatients.filter(p => p.name.toLowerCase().includes(query.toLowerCase()))
    : []

  const handleSelect = (p: any) => {
    setPatient(p)
    setQuery(p.name)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          className="h-auto py-4 flex flex-col gap-2 hover:bg-purple-50 border-slate-200 dark:border-slate-800"
        >
          <div className="p-2 rounded-full bg-purple-50 text-purple-600">
            <Phone className="h-5 w-5" />
          </div>
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Visitor Pass</span>
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Issue Visitor Pass</DialogTitle>
          <DialogDescription>
            Generate a temporary gate pass. Please verify visitor identity.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="space-y-2">
            <Label>Visitor Name</Label>
            <Input placeholder="Enter visitor Name" />
          </div>

          {/* Enhanced Patient Search */}
          <div className="space-y-2 relative">
            <Label>Patient Search (IPD)</Label>
            <Input
              placeholder="Search by Patient Name (min 3 chars)..."
              value={query}
              onChange={(e) => {
                setQuery(e.target.value)
                if (!e.target.value) setPatient(null)
              }}
              className={patient ? 'border-green-500 bg-green-50' : ''}
            />
            {patient && <span className="text-xs text-green-600 font-medium absolute right-3 top-9">✓ Selected</span>}

            {/* Mock Search Dropdown */}
            {searchResults.length > 0 && !patient && (
              <div className="absolute z-10 w-full bg-white border rounded-md shadow-lg mt-1 p-1">
                {searchResults.map(p => (
                  <div
                    key={p.ipdId}
                    className="p-2 hover:bg-slate-100 cursor-pointer rounded text-sm"
                    onClick={() => handleSelect(p)}
                  >
                    <div className="font-semibold">{p.name}</div>
                    <div className="text-xs text-slate-500">{p.ipdId} • Bed: {p.bed}</div>
                  </div>
                ))}
              </div>
            )}
            {patient && (
              <div className="text-xs bg-slate-100 p-2 rounded mt-1 flex justify-between">
                <span>Admitted in: <strong>{patient.bed}</strong></span>
                <span>ID: {patient.ipdId}</span>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <Label>Valid For</Label>
            <Select value={duration} onValueChange={setDuration}>
              <SelectTrigger>
                <SelectValue placeholder="Duration" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1">1 Hour</SelectItem>
                <SelectItem value="2">2 Hours</SelectItem>
                <SelectItem value="4">4 Hours</SelectItem>
                <SelectItem value="24">Full Day</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={() => setOpen(false)} disabled={!patient}>Print Pass</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
