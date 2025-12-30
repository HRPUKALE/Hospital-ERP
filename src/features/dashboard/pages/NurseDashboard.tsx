import { useState, useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { getMockBeds } from '@/services/mock/wardService'
import { getMockPrescriptions } from '@/services/mock/pharmacyService'
import { useAuthStore } from '@/store/authStore'
import toast from 'react-hot-toast'
import {
  Heart,
  Activity,
  Clock,
  CheckCircle2,
  AlertCircle,
  Pill,
  ClipboardCheck,
  User,
  Bed
} from 'lucide-react'

const getNurseDashboardData = async () => {
  await new Promise(resolve => setTimeout(resolve, 300))

  // 1. Get All Beds/Patients
  const allBeds = getMockBeds()
  const occupiedBeds = allBeds.filter(b => b.status === 'occupied')

  // 2. Mock Assignment: Only assign the first 4 occupied beds to this nurse
  // In a real app, we would filter by 'assignedNurseId'
  const assignedPatients = occupiedBeds.slice(0, 4)

  // 3. Get Medications only for these 4 patients
  // (Mock logic: just taking a subset to match realistic workload)
  const prescriptions = getMockPrescriptions()
  const myPatientIds = assignedPatients.map(p => p.patientId)

  const pendingMedications = prescriptions
    .filter(p => p.status === 'Pending' && p.patientId && myPatientIds.includes(p.patientId))
    .slice(0, 12) // Limit to realistic number per shift

  return {
    assignedPatients,
    stats: {
      patientCount: assignedPatients.length,
      vitalsDue: 2, // Realistic for 4 patients
      medsDue: pendingMedications.length > 0 ? pendingMedications.length : 8, // Fallback if mock data mismatch
      criticalAlerts: 1
    },
    tasks: [
      { id: 1, type: 'Vitals Check', patient: assignedPatients[0]?.patientName || 'Sarah Conner', time: '10:00 AM', priority: 'high', status: 'pending' },
      { id: 2, type: 'Medication', patient: assignedPatients[1]?.patientName || 'John Doe', time: '10:15 AM', priority: 'normal', status: 'pending' },
      { id: 3, type: 'Dorsal Dressing', patient: assignedPatients[2]?.patientName || 'Robert Smith', time: '11:00 AM', priority: 'low', status: 'pending' },
      { id: 4, type: 'IV Fluid Change', patient: assignedPatients[3]?.patientName || 'Mary Jane', time: '11:30 AM', priority: 'normal', status: 'pending' },
    ],
    pendingHandovers: [
      {
        id: 'h1',
        from: 'Nurse Sarah (Night Shift)',
        patientName: occupiedBeds[4]?.patientName || 'New Transfer Patient',
        content: 'SBAR: Transfer from ICU. Stable but requires hourly BP monitoring.',
        time: '07:45 AM'
      }
    ],
    criticalAlerts: [
      { id: 'a1', patientName: 'Heidi Hickle', message: 'Critical Lab Result: Potassium 2.5 mmol/L', time: '10 min ago' }
    ]
  }
}

export function NurseDashboard() {
  const user = useAuthStore((state) => state.user)
  const { data, isLoading } = useQuery({
    queryKey: ['nurse-dashboard'],
    queryFn: getNurseDashboardData,
  })

  // State to track locally completed tasks for the session
  const [completedTaskIds, setCompletedTaskIds] = useState<number[]>([])

  const handleTaskComplete = (taskId: number) => {
    setCompletedTaskIds(prev => [...prev, taskId])
    toast.success("Task marked as complete")
  }

  const handleTaskSnooze = (taskId: number) => {
    toast('Task snoozed for 15 minutes', {
      icon: '⏰',
    })
  }

  // State for dynamic patient list (simulating handover updates)
  const [myPatients, setMyPatients] = useState<any[]>([])
  const [myHandovers, setMyHandovers] = useState<any[]>([])

  useEffect(() => {
    if (data) {
      setMyPatients(data.assignedPatients)
      setMyHandovers(data.pendingHandovers)
    }
  }, [data])

  const handleAcknowledgeHandover = (handoverId: string) => {
    const handover = myHandovers.find(h => h.id === handoverId)
    if (handover) {
      // 1. Remove from handovers
      setMyHandovers(prev => prev.filter(h => h.id !== handoverId))

      // 2. Add to patients request
      // In reality, we'd fetch the full patient details. Here we mock it based on the handover info.
      const newPatient = {
        patientId: 'p-new-' + handoverId, // Mock ID
        patientName: handover.patientName,
        bedNumber: 'Transfer',
        status: 'occupied',
        acuity: 3
      }
      setMyPatients(prev => [...prev, newPatient])

      toast.success(`Handover accepted. ${handover.patientName} added to your patient list.`)
    }
  }

  // Helper for greeting based on time
  const getGreeting = () => {
    const hour = new Date().getHours()
    if (hour < 12) return 'Good Morning'
    if (hour < 18) return 'Good Afternoon'
    return 'Good Evening'
  }

  if (isLoading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-teal-500 border-t-transparent"></div>
          <p className="text-muted-foreground animate-pulse">Loading nursing station...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Healing/Calming Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-teal-950 dark:text-teal-50">
            {getGreeting()}, Nurse {user?.name || 'Staff'}
          </h1>
          <p className="text-muted-foreground flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            On Duty • General Ward • Shift A
          </p>
        </div>
        <div className="flex gap-2">
          <Button className="bg-teal-600 hover:bg-teal-700 text-white shadow-md shadow-teal-200 dark:shadow-none transition-all">
            <Activity className="mr-2 h-4 w-4" />
            Record Vitals
          </Button>
          <Button variant="outline" className="border-teal-200 text-teal-700 hover:bg-teal-50 dark:border-teal-800 dark:text-teal-300 dark:hover:bg-teal-900/20">
            <ClipboardCheck className="mr-2 h-4 w-4" />
            Handover Report
          </Button>
        </div>
      </div>

      {/* CRITICAL ALERTS BANNER - SAFETY FIRST */}
      {data?.criticalAlerts && data.criticalAlerts.length > 0 && (
        <Card className="border-l-4 border-l-red-500 bg-red-50/50 dark:bg-red-900/10 animate-pulse mb-6">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="p-2 bg-red-100 dark:bg-red-900 rounded-full text-red-600 dark:text-red-200">
              <AlertCircle className="h-6 w-6" />
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-red-700 dark:text-red-300">Critical Attention Required</h3>
              <div className="space-y-1 mt-1">
                {data.criticalAlerts.map(alert => (
                  <div key={alert.id} className="text-sm text-red-800 dark:text-red-200 flex justify-between">
                    <span>{alert.patientName}: {alert.message}</span>
                    <span className="font-mono text-xs opacity-75">{alert.time}</span>
                  </div>
                ))}
              </div>
            </div>
            <Button variant="destructive" size="sm" onClick={() => toast.success('Alert Acknowledged')}>Dismiss</Button>
          </CardContent>
        </Card>
      )}

      {/* KPI Stats - Using Teal/Emerald for 'Safe/Healing' feel */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="bg-gradient-to-br from-teal-50 to-white dark:from-teal-900/20 dark:to-slate-900 border-teal-100 dark:border-teal-900 shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-teal-900 dark:text-teal-100">
              Assigned Patients
            </CardTitle>
            <User className="h-4 w-4 text-teal-600 dark:text-teal-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-teal-700 dark:text-teal-300">{myPatients.length}</div>
            <p className="text-xs text-teal-600/80 dark:text-teal-400/80">
              Current Load
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-50 to-white dark:from-blue-900/20 dark:to-slate-900 border-blue-100 dark:border-blue-900 shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-blue-900 dark:text-blue-100">
              Vitals Due
            </CardTitle>
            <Heart className="h-4 w-4 text-blue-600 dark:text-blue-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-700 dark:text-blue-300">{data?.stats.vitalsDue || 0}</div>
            <p className="text-xs text-blue-600/80 dark:text-blue-400/80">
              Next round in 15m
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-white dark:from-purple-900/20 dark:to-slate-900 border-purple-100 dark:border-purple-900 shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-purple-900 dark:text-purple-100">
              Meds Due
            </CardTitle>
            <Pill className="h-4 w-4 text-purple-600 dark:text-purple-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-700 dark:text-purple-300">{data?.stats.medsDue || 0}</div>
            <p className="text-xs text-purple-600/80 dark:text-purple-400/80">
              Pending administration
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-amber-50 to-white dark:from-amber-900/20 dark:to-slate-900 border-amber-100 dark:border-amber-900 shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-amber-900 dark:text-amber-100">
              Critical Alerts
            </CardTitle>
            <AlertCircle className="h-4 w-4 text-amber-600 dark:text-amber-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-700 dark:text-amber-300">{data?.stats.criticalAlerts || 0}</div>
            <p className="text-xs text-amber-600/80 dark:text-amber-400/80">
              Requires attention
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-7">

        {/* Patient Status Board */}
        <Card className="md:col-span-4 border-slate-200 dark:border-slate-800 shadow-md h-fit">
          <CardHeader>
            <CardTitle>My Patients</CardTitle>
            <CardDescription>Real-time status monitor</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {myPatients && myPatients.length > 0 ? (
                myPatients.map((bed, idx) => (
                  <div key={idx} className="flex items-center justify-between p-4 hover:bg-slate-50 dark:hover:bg-slate-900/30 transition-colors cursor-pointer group">
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 font-bold group-hover:bg-blue-200 transition-colors">
                        {bed.number}
                      </div>
                      <div>
                        <p className="font-semibold text-sm text-slate-800 dark:text-slate-200">{bed.patientName || 'Unknown Patient'}</p>
                        <p className="text-xs text-muted-foreground flex items-center gap-1">
                          <Clock className="w-3 h-3" /> Admitted: 2 days ago
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200">Stable</Badge>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-8 text-center text-muted-foreground">No assigned patients</div>
              )}
            </div>
          </CardContent>
          <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/20">
            <Button variant="ghost" size="sm" className="w-full text-slate-500 hover:text-teal-600">View All Patients</Button>
          </div>
        </Card>

        {/* Task Timeline */}
        <div className="md:col-span-3 space-y-6">
          <Card className="border-l-4 border-l-purple-500 shadow-sm border-y-slate-200 border-r-slate-200 dark:border-slate-800">
            <CardHeader className="pb-3 bg-purple-50/50 dark:bg-purple-900/10">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base text-purple-900 dark:text-purple-100">Nursing Tasks</CardTitle>
                <Badge variant="secondary" className="bg-white text-purple-700 shadow-sm">{data?.tasks.length} Pending</Badge>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              <ScrollArea className="h-[350px] pr-4">
                <div className="space-y-0">
                  {data?.tasks
                    .filter(task => !completedTaskIds.includes(task.id))
                    .map((task, idx) => (
                      <div key={task.id} className="flex gap-4 relative pb-8 last:pb-0 group">
                        <div className="flex flex-col items-center">
                          <div className={`w-3 h-3 rounded-full ring-4 ring-white dark:ring-slate-950 z-10 ${task.priority === 'high' ? 'bg-red-500' : 'bg-blue-500'
                            }`}></div>
                          {idx !== (data?.tasks.filter(t => !completedTaskIds.includes(t.id)).length || 0) - 1 && (
                            <div className="w-0.5 h-full bg-slate-200 dark:bg-slate-800 absolute top-3 bottom-[-10px]"></div>
                          )}
                        </div>
                        <div className="flex-1 bg-white dark:bg-slate-900 p-3 -mt-2 rounded-lg border border-slate-100 dark:border-slate-800 hover:border-purple-200 dark:hover:border-purple-800 hover:shadow-md transition-all">
                          <div className="flex justify-between items-start mb-1">
                            <span className="font-semibold text-sm text-slate-800 dark:text-slate-100">{task.type}</span>
                            <span className="text-xs text-muted-foreground flex items-center bg-slate-100 px-1.5 py-0.5 rounded">
                              <Clock className="h-3 w-3 mr-1" /> {task.time}
                            </span>
                          </div>
                          <p className="text-xs text-slate-600 dark:text-slate-400 mb-3">Patient: <span className="font-medium">{task.patient}</span></p>
                          <div className="flex gap-2">
                            <Button
                              onClick={() => handleTaskComplete(task.id)}
                              size="sm" variant="outline" className="h-7 text-xs flex-1 bg-slate-50 hover:bg-green-50 hover:text-green-600 hover:border-green-200">
                              <CheckCircle2 className="w-3 h-3 mr-1" />
                              Done
                            </Button>
                            <Button
                              onClick={() => handleTaskSnooze(task.id)}
                              size="sm" variant="outline" className="h-7 text-xs flex-1 bg-slate-50 hover:bg-red-50 hover:text-red-600 hover:border-red-200">
                              Snooze
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  {(!data?.tasks || data.tasks.filter(t => !completedTaskIds.includes(t.id)).length === 0) && (
                    <div className="text-center py-8 text-muted-foreground text-sm">No pending tasks</div>
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>

          {/* Incoming Handovers Widget */}
          <Card className="border-l-4 border-l-orange-500 shadow-sm border-y-slate-200 border-r-slate-200 dark:border-slate-800">
            <CardHeader className="pb-3 bg-orange-50/50 dark:bg-orange-900/10">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base text-orange-900 dark:text-orange-100">Incoming Handovers</CardTitle>
                <Badge variant="secondary" className="bg-white text-orange-700 shadow-sm">
                  {data?.pendingHandovers?.length || 0} New
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="space-y-4">
                {myHandovers?.map(handover => (
                  <div key={handover.id} className="bg-white dark:bg-slate-900 p-4 rounded-lg border border-orange-100 dark:border-orange-900/50 hover:shadow-sm transition-all">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <p className="font-semibold text-slate-800 dark:text-slate-200">{handover.patientName}</p>
                        <p className="text-xs text-muted-foreground">From: {handover.from}</p>
                      </div>
                      <span className="text-xs font-mono text-slate-500">{handover.time}</span>
                    </div>
                    <div className="text-sm text-slate-600 dark:text-slate-400 mb-3 bg-slate-50 dark:bg-slate-950 p-2 rounded border border-slate-100 dark:border-slate-800">
                      {handover.content}
                    </div>
                    <Button
                      size="sm"
                      className="w-full bg-orange-100 text-orange-700 hover:bg-orange-200 border-orange-200 shadow-none"
                      onClick={() => handleAcknowledgeHandover(handover.id)}
                    >
                      <ClipboardCheck className="w-3 h-3 mr-2" /> Acknowledge & Add to My List
                    </Button>
                  </div>
                ))}
                {(!myHandovers || myHandovers.length === 0) && (
                  <div className="text-center text-sm text-muted-foreground py-4">No pending handovers</div>
                )}
                {(!data?.pendingHandovers || data.pendingHandovers.length === 0) && (
                  <div className="text-center text-sm text-muted-foreground py-4">No pending handovers</div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
