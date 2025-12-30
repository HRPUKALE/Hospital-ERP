import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { formatDate } from '@/lib/utils'
import { Calendar, Clock, User, ChevronLeft, ChevronRight, History } from 'lucide-react'
import { getAppointmentsByDate, getAppointmentsByPatient } from '@/services/mock/appointmentData'
import { Appointment } from '@/types/appointment'
import { useAuthStore } from '@/store/authStore'

const statusColors = {
  Scheduled: 'bg-blue-100 text-blue-800 border-blue-300 dark:bg-blue-900 dark:text-blue-200',
  Confirmed: 'bg-green-100 text-green-800 border-green-300 dark:bg-green-900 dark:text-green-200',
  'In Progress': 'bg-yellow-100 text-yellow-800 border-yellow-300 dark:bg-yellow-900 dark:text-yellow-200',
  Completed: 'bg-gray-100 text-gray-800 border-gray-300 dark:bg-gray-900 dark:text-gray-200',
  Cancelled: 'bg-red-100 text-red-800 border-red-300 dark:bg-red-900 dark:text-red-200',
  'No Show': 'bg-orange-100 text-orange-800 border-orange-300 dark:bg-orange-900 dark:text-orange-200',
} as Record<string, string>

interface CalendarViewProps {
  patientId?: string
}

export function CalendarView({ patientId }: CalendarViewProps) {
  const [selectedDate, setSelectedDate] = useState(new Date())
  const user = useAuthStore((state) => state.user)

  const { data: appointments = [], isLoading } = useQuery({
    queryKey: ['appointments', patientId ? `patient-${patientId}` : selectedDate.toISOString().split('T')[0], user?.id],
    queryFn: () => {
      if (patientId) {
        // Patient History Mode
        const patientAppointments = getAppointmentsByPatient(patientId)
        // Sort by date descending
        return patientAppointments.sort((a, b) => new Date(b.appointmentDate).getTime() - new Date(a.appointmentDate).getTime())
      } else {
        // Doctor/Admin Calendar Mode
        let dateAppointments = getAppointmentsByDate(selectedDate)
        // Filter for doctor
        if (user?.role === 'doctor') {
          dateAppointments = dateAppointments.filter(apt => apt.doctorId === user.id)
        }
        return dateAppointments.slice(0, 50)
      }
    },
  })

  const navigateDate = (days: number) => {
    const newDate = new Date(selectedDate)
    newDate.setDate(newDate.getDate() + days)
    setSelectedDate(newDate)
  }

  const isPatientMode = !!patientId

  return (
    <div className="space-y-4 sm:space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
            {isPatientMode ? <History className="h-4 w-4" /> : <Calendar className="h-4 w-4 sm:h-5 sm:w-5" />}
            {isPatientMode ? 'Appointment History' : 'Appointment Calendar'}
          </CardTitle>
          <CardDescription className="text-sm">
            {isPatientMode ? 'Past and upcoming visits' : 'View and manage appointments'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!isPatientMode && (
            <div className="flex items-center justify-between mb-4 sm:mb-6 gap-2">
              <Button variant="outline" size="icon" onClick={() => navigateDate(-1)}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <div className="text-center min-w-0 flex-1">
                <div className="font-semibold text-sm sm:text-base md:text-lg truncate">{formatDate(selectedDate)}</div>
                <Button variant="ghost" size="sm" onClick={() => setSelectedDate(new Date())} className="mt-1 text-xs sm:text-sm">
                  Today
                </Button>
              </div>
              <Button variant="outline" size="icon" onClick={() => navigateDate(1)}>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          )}

          {isLoading ? (
            <div className="text-center py-8 text-muted-foreground">Loading appointments...</div>
          ) : appointments.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              {isPatientMode ? 'No appointment history found' : 'No appointments scheduled for this date'}
            </div>
          ) : (
            <div className="space-y-4">
              {/* If Patient Mode: Just list them. If Calendar Mode: Group by Time (existing logic roughly, but we can simplify) */}

              {isPatientMode ? (
                <div className="space-y-3">
                  {appointments.map((appointment) => (
                    <div key={appointment.id} className="p-4 border rounded-lg hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors">
                      <div className="flex flex-col sm:flex-row justify-between gap-3">
                        <div>
                          <div className="font-semibold flex items-center gap-2">
                            {formatDate(appointment.appointmentDate)}
                            <span className="text-muted-foreground font-normal text-sm">at {appointment.appointmentTime}</span>
                          </div>
                          <div className="text-sm text-muted-foreground mt-1 flex items-center gap-2">
                            <User className="h-3 w-3" /> {appointment.doctorName} ({appointment.department})
                          </div>
                          <div className="text-sm mt-2 font-medium text-slate-700 dark:text-slate-300">
                            {appointment.reason}
                          </div>
                        </div>
                        <div className="flex items-start gap-2">
                          <Badge variant="outline">{appointment.type}</Badge>
                          <Badge className={statusColors[appointment.status]}>{appointment.status}</Badge>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                /* Calendar Mode - Sort/Group by Time */
                (() => {
                  const groupedAppointments = appointments.reduce((acc, apt) => {
                    const time = apt.appointmentTime
                    if (!acc[time]) acc[time] = []
                    acc[time].push(apt)
                    return acc
                  }, {} as Record<string, Appointment[]>)
                  const sortedTimes = Object.keys(groupedAppointments).sort()

                  return sortedTimes.map((time) => (
                    <div key={time}>
                      <div className="text-sm font-medium text-muted-foreground mb-2 flex items-center gap-2">
                        <Clock className="h-4 w-4" />
                        {time}
                      </div>
                      <div className="space-y-2 ml-6">
                        {(groupedAppointments[time] || []).map((appointment) => (
                          <div
                            key={appointment.id}
                            className="p-3 sm:p-4 border rounded-lg hover:bg-accent transition-colors cursor-pointer"
                          >
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-0">
                              <div className="flex-1 min-w-0">
                                <div className="font-medium text-sm sm:text-base truncate">{appointment.patientName}</div>
                                <div className="text-xs sm:text-sm text-muted-foreground flex items-center gap-2 mt-1">
                                  <User className="h-3 w-3 flex-shrink-0" />
                                  <span className="truncate">{appointment.doctorName}</span>
                                </div>
                                {appointment.reason && (
                                  <div className="text-xs text-muted-foreground mt-1 truncate">{appointment.reason}</div>
                                )}
                              </div>
                              <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
                                <Badge variant="outline" className="text-xs">{appointment.type}</Badge>
                                <Badge
                                  className={`text-xs ${statusColors[appointment.status] || 'bg-gray-100 text-gray-800'}`}
                                >
                                  {appointment.status}
                                </Badge>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))
                })()
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
