import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import { getAppointmentsByDoctor, getMockAppointments } from '@/services/mock/appointmentData'
import { getMockLabOrders } from '@/services/mock/labService'
import {
  Users,
  ClipboardList,
  Activity,
  Stethoscope,
  Clock,
  AlertCircle,
  Calendar as CalendarIcon,
  Video,
  User,
  FlaskConical,
  ArrowRight
} from 'lucide-react'

// Mock data helpers
const getDoctorDashboardData = async (doctorId: string) => {
  await new Promise(resolve => setTimeout(resolve, 300))
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const appointments = getAppointmentsByDoctor(doctorId)
  const allAppointments = appointments.length > 0 ? appointments : getMockAppointments().slice(0, 5)

  // Filter for today - simplistic mock logic
  const todayAppointments = allAppointments.slice(0, 8)

  const labOrders = getMockLabOrders()
  const criticalResults = labOrders.filter(order => order.priority === 'Stat' || order.priority === 'Urgent')

  return {
    todayAppointments,
    stats: {
      appointments: todayAppointments.length,
      pendingReports: 4,
      inpatients: 12,
      consultationsDone: 3
    },
    alerts: criticalResults.slice(0, 3)
  }
}

export function DoctorDashboard() {
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)
  const [activeTab, setActiveTab] = useState<'queue' | 'rounds'>('queue')

  const { data, isLoading } = useQuery({
    queryKey: ['doctor-dashboard', user?.id],
    queryFn: () => getDoctorDashboardData(user?.id || ''),
    enabled: !!user?.id,
  })

  // Helper for greeting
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
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
          <p className="text-muted-foreground">Loading your workspace...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            {getGreeting()}, Dr. {user?.name || 'User'}
          </h1>
          <p className="text-muted-foreground">
            {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            {' • '}
            <span className="text-green-600 font-medium bg-green-50 dark:bg-green-900/20 px-2 py-0.5 rounded-full text-sm">
              Online & Available
            </span>
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => navigate('/appointments')}>
            <CalendarIcon className="mr-2 h-4 w-4" />
            My Schedule
          </Button>
          <Button onClick={() => navigate('/patients')}>
            <Users className="mr-2 h-4 w-4" />
            My Patients
          </Button>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="bg-gradient-to-br from-blue-50 to-white dark:from-blue-900/20 dark:to-slate-900 border-blue-100 dark:border-blue-900 shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-blue-900 dark:text-blue-100">
              Today's Appointments
            </CardTitle>
            <Users className="h-4 w-4 text-blue-600 dark:text-blue-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-700 dark:text-blue-300">{data?.stats.appointments}</div>
            <p className="text-xs text-blue-600/80 dark:text-blue-400/80">
              {data?.stats.consultationsDone} completed
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-white dark:from-purple-900/20 dark:to-slate-900 border-purple-100 dark:border-purple-900 shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-purple-900 dark:text-purple-100">
              Pending Reports
            </CardTitle>
            <FlaskConical className="h-4 w-4 text-purple-600 dark:text-purple-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-700 dark:text-purple-300">{data?.stats.pendingReports}</div>
            <p className="text-xs text-purple-600/80 dark:text-purple-400/80">
              Requires review
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-indigo-50 to-white dark:from-indigo-900/20 dark:to-slate-900 border-indigo-100 dark:border-indigo-900 shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-indigo-900 dark:text-indigo-100">
              Inpatients
            </CardTitle>
            <Activity className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-indigo-700 dark:text-indigo-300">{data?.stats.inpatients}</div>
            <p className="text-xs text-indigo-600/80 dark:text-indigo-400/80">
              2 for discharge
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-emerald-50 to-white dark:from-emerald-900/20 dark:to-slate-900 border-emerald-100 dark:border-emerald-900 shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-emerald-900 dark:text-emerald-100">
              Quality Score
            </CardTitle>
            <Stethoscope className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-700 dark:text-emerald-300">98%</div>
            <p className="text-xs text-emerald-600/80 dark:text-emerald-400/80">
              Patient satisfaction
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-7">

        {/* Main Appointment Queue - Takes up 5/7 columns */}
        <Card className="md:col-span-5 h-full flex flex-col border-slate-200 dark:border-slate-800 shadow-md">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Patient Queue</CardTitle>
                <CardDescription>Upcoming appointments for today</CardDescription>
              </div>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant={activeTab === 'queue' ? 'default' : 'ghost'}
                  onClick={() => setActiveTab('queue')}
                >
                  OPD Queue
                </Button>
                <Button
                  size="sm"
                  variant={activeTab === 'rounds' ? 'default' : 'ghost'}
                  onClick={() => setActiveTab('rounds')}
                >
                  IPD Rounds
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="flex-1 p-0">
            {activeTab === 'queue' ? (
              <div className="space-y-4">
                {data?.todayAppointments.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">
                    <CalendarIcon className="h-12 w-12 mx-auto mb-3 opacity-20" />
                    <p>No appointments scheduled for today</p>
                  </div>
                ) : (
                  <div className="flex flex-col">
                    <div className="grid grid-cols-12 gap-4 px-6 py-3 bg-slate-50 dark:bg-slate-900/50 text-xs font-semibold text-muted-foreground border-b border-slate-100 dark:border-slate-800">
                      <div className="col-span-2">TIME</div>
                      <div className="col-span-4">PATIENT</div>
                      <div className="col-span-2">TYPE</div>
                      <div className="col-span-2">STATUS</div>
                      <div className="col-span-2 text-right">ACTION</div>
                    </div>
                    <div className="divide-y divide-slate-100 dark:divide-slate-800">
                      {data?.todayAppointments.map((apt, index) => (
                        <div key={apt.id} className="grid grid-cols-12 gap-4 px-6 py-4 items-center hover:bg-slate-50 dark:hover:bg-slate-900/30 transition-colors group">
                          <div className="col-span-2 font-medium flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
                            <Clock className="h-3.5 w-3.5 text-slate-400" />
                            {new Date(apt.appointmentDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </div>
                          <div className="col-span-4">
                            <div className="font-semibold text-sm text-slate-900 dark:text-slate-100">{apt.patientName}</div>
                            <div className="text-xs text-muted-foreground truncate flex items-center gap-1">
                              {apt.reason || 'General Checkup'}
                            </div>
                          </div>
                          <div className="col-span-2">
                            {apt.type === 'Video' ? (
                              <Badge variant="secondary" className="bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border-indigo-200">
                                <Video className="h-3 w-3 mr-1" /> Video
                              </Badge>
                            ) : (
                              <Badge variant="outline" className="text-slate-600 bg-slate-50">
                                <User className="h-3 w-3 mr-1" /> Visit
                              </Badge>
                            )}
                          </div>
                          <div className="col-span-2">
                            <Badge
                              variant={apt.status === 'Confirmed' ? 'default' : 'secondary'}
                              className={apt.status === 'Confirmed' ? 'bg-green-100 text-green-700 hover:bg-green-200 border-green-200' : ''}
                            >
                              {apt.status}
                            </Badge>
                          </div>
                          <div className="col-span-2 text-right opacity-0 group-hover:opacity-100 transition-opacity">
                            <Button
                              size="sm"
                              className="h-8 w-full bg-blue-600 hover:bg-blue-700 text-white"
                              onClick={() => navigate(`/consultation/${apt.patientId}`)}
                            >
                              Attend
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                <Activity className="h-12 w-12 mx-auto mb-3 opacity-20" />
                <p>No active IPD rounds scheduled right now.</p>
                <Button variant="link" className="mt-2 text-blue-600">View All Inpatients</Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Sidebar - Alerts & Quick Actions - Takes up 2/7 columns */}
        <div className="md:col-span-2 space-y-6">

          {/* Critical Alerts */}
          <Card className="border-red-100 dark:border-red-900/30 shadow-sm">
            <CardHeader className="pb-3 pt-4 px-4">
              <CardTitle className="text-sm flex items-center text-red-600 font-bold uppercase tracking-wider">
                <AlertCircle className="h-4 w-4 mr-2" />
                Action Required
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 px-4 pb-4">
              {data?.alerts.length === 0 ? (
                <p className="text-sm text-muted-foreground">No critical alerts.</p>
              ) : (
                data?.alerts.map((alert, i) => (
                  <div key={i} className="flex gap-3 items-start p-3 bg-red-50 dark:bg-red-900/10 rounded-lg border border-red-100 dark:border-red-900/20">
                    <div className="mt-0.5 p-1 bg-red-100 dark:bg-red-900/40 rounded-full">
                      <FlaskConical className="h-3 w-3 text-red-600 dark:text-red-400" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-red-900 dark:text-red-100">{alert.testName}</p>
                      <p className="text-xs text-red-700 dark:text-red-300 font-medium">High: {alert.patientName}</p>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card className="shadow-sm">
            <CardHeader className="pb-3 pt-4 px-4">
              <CardTitle className="text-base font-semibold text-slate-800 dark:text-slate-100">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-2 px-4 pb-4">
              <Button variant="outline" className="w-full justify-start text-left h-auto py-3 hover:bg-slate-50 hover:border-blue-200 transition-all font-medium" onClick={() => navigate('/patients/register')}>
                <div className="p-1.5 bg-blue-100 rounded-md mr-3 text-blue-600">
                  <Users className="h-4 w-4" />
                </div>
                Register Patient
              </Button>
              <Button variant="outline" className="w-full justify-start text-left h-auto py-3 hover:bg-slate-50 hover:border-purple-200 transition-all font-medium" onClick={() => navigate('/lab')}>
                <div className="p-1.5 bg-purple-100 rounded-md mr-3 text-purple-600">
                  <FlaskConical className="h-4 w-4" />
                </div>
                Order Lab Test
              </Button>
              <Button variant="outline" className="w-full justify-start text-left h-auto py-3 hover:bg-slate-50 hover:border-green-200 transition-all font-medium">
                <div className="p-1.5 bg-green-100 rounded-md mr-3 text-green-600">
                  <Video className="h-4 w-4" />
                </div>
                Start Tele-Consult
              </Button>
            </CardContent>
          </Card>

          {/* Next Up Mini Card */}
          {data?.todayAppointments[0] && (
            <Card className="bg-slate-900 text-white border-0 shadow-lg relative overflow-hidden">
              <div className="absolute top-0 right-0 p-3 opacity-10">
                <Clock className="w-24 h-24" />
              </div>
              <CardContent className="p-5 relative z-10">
                <div className="flex items-center gap-2 text-xs text-slate-400 uppercase font-bold tracking-widest mb-3">
                  <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                  Up Next
                </div>
                <div className="text-xl font-bold truncate mb-1">{data.todayAppointments[0].patientName}</div>
                <div className="text-sm text-slate-300 mb-5 flex px-2 py-1 bg-slate-800/50 rounded-md w-fit">
                  {new Date(data.todayAppointments[0].appointmentDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  <span className="mx-2">•</span>
                  {data.todayAppointments[0].reason || 'Consultation'}
                </div>
                <Button
                  size="sm"
                  className="w-full bg-white text-slate-900 hover:bg-slate-100 font-semibold"
                  onClick={() => navigate(`/consultation/${data.todayAppointments[0].patientId}`)}
                >
                  Start Consultation <ArrowRight className="ml-2 h-3 w-3" />
                </Button>
              </CardContent>
            </Card>
          )}

        </div>
      </div>
    </div>
  )
}
