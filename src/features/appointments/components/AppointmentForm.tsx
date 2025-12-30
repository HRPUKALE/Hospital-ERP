import { useState, useEffect, useMemo } from 'react'
import { useLocation } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useQuery } from '@tanstack/react-query'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { PatientSearch } from '@/features/patients/components/PatientSearch'
import { patientService } from '@/services/mock/patientService'
import { Patient } from '@/types/patient'
import { Calendar, Clock, User, Stethoscope, MapPin, Check, AlertCircle } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import toast from 'react-hot-toast'
import { useAuthStore } from '@/store/authStore'
import { usePermissions } from '@/hooks/usePermissions'

// --- Mock Data Constants ---
const DEPARTMENTS = ['General Medicine', 'Cardiology', 'Orthopaedics', 'Pediatrics', 'Neurology', 'Gynaecology']

const MOCK_DOCTORS = [
  { id: 'doc-1', name: 'Dr. James Wilson', dept: 'Cardiology', image: 'JW', cabin: '204' },
  { id: 'doc-2', name: 'Dr. Maria Garcia', dept: 'General Medicine', image: 'MG', cabin: '102' },
  { id: 'doc-3', name: 'Dr. William Brown', dept: 'Orthopaedics', image: 'WB', cabin: '305' },
  { id: 'doc-4', name: 'Dr. Jennifer Lee', dept: 'Pediatrics', image: 'JL', cabin: '110' },
  { id: 'doc-5', name: 'Dr. Chris Davis', dept: 'Neurology', image: 'CD', cabin: '401' },
  { id: 'doc-6', name: 'Dr. Sarah Smith', dept: 'Gynaecology', image: 'SS', cabin: '215' },
  { id: 'doc-7', name: 'Dr. Michael Chen', dept: 'General Medicine', image: 'MC', cabin: '105' },
]

// --- Slots Generator ---
const generateSlots = (dateStr: string) => {
  const slots = []
  const startHour = 9
  const endHour = 17

  for (let h = startHour; h < endHour; h++) {
    for (let m = 0; m < 60; m += 15) {
      const time = `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`
      // Randomly mark some as busy for "realism"
      // Deterministic pseudo-random based on time string char codes sum
      const isBusy = (time.split('').reduce((a, b) => a + b.charCodeAt(0), 0) + dateStr.length) % 7 === 0
      slots.push({ time, isBusy })
    }
  }
  return slots
}

const appointmentSchema = z.object({
  patientId: z.string().min(1, 'Patient is required'),
  doctorId: z.string().min(1, 'Doctor is required'),
  date: z.string().min(1, 'Date is required'),
  time: z.string().min(1, 'Time is required'),
  type: z.enum(['Consultation', 'Follow-up', 'Procedure', 'Emergency']),
  priority: z.enum(['Routine', 'Urgent', 'Emergency']),
  duration: z.coerce.number().min(5, 'Duration must be at least 5 minutes'),
  reason: z.string().min(1, 'Reason is required'),
  notes: z.string().optional(),
})

type AppointmentFormData = z.infer<typeof appointmentSchema>

interface AppointmentFormProps {
  onAppointmentCreated?: () => void
  isDialog?: boolean
}

export function AppointmentForm({ onAppointmentCreated, isDialog = false }: AppointmentFormProps) {
  const location = useLocation()
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [selectedDept, setSelectedDept] = useState<string>('General Medicine') // Default
  const { user } = useAuthStore()
  const { role } = usePermissions()

  const { data: allPatients } = useQuery({
    queryKey: ['patients-minimal'],
    queryFn: () => patientService.getAll()
  })

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
    reset,
  } = useForm<AppointmentFormData>({
    resolver: zodResolver(appointmentSchema),
    defaultValues: {
      type: 'Consultation',
      priority: 'Routine',
      duration: 30,
      date: new Date().toISOString().split('T')[0],
      time: '',
      doctorId: role === 'doctor' && user ? user.id : '',
    },
  })

  const selectedDate = watch('date')
  const selectedTime = watch('time')
  const selectedDoctorId = watch('doctorId')

  // Memoize slots to avoid jitter
  const slots = useMemo(() => generateSlots(selectedDate || 'today'), [selectedDate])

  // Filter doctors based on department
  const filteredDoctors = useMemo(() => {
    if (role === 'doctor') return [] // Doctor sees themselves (handled differently)
    return MOCK_DOCTORS.filter(d => d.dept === selectedDept)
  }, [selectedDept, role])

  useEffect(() => {
    // Auto-select doctor if role is doctor
    if (role === 'doctor' && user?.id) {
      setValue('doctorId', user.id)
    }

    // Auto-select patient from navigation
    const patientId = location.state?.patientId
    if (patientId && allPatients) {
      const patient = allPatients.find(p => p.id === patientId)
      if (patient) {
        setSelectedPatient(patient)
        setValue('patientId', patient.id)
      }
    }
  }, [location.state, allPatients, setValue, role, user])

  const onSubmit = async () => {
    if (!selectedPatient) {
      toast.error('Please select a patient')
      return
    }
    if (!selectedTime) {
      toast.error('Please select a time slot')
      return
    }

    setIsSubmitting(true)
    try {
      await new Promise(resolve => setTimeout(resolve, 800)) // Mock delay
      toast.success('Appointment scheduled successfully')
      reset({
        type: 'Consultation',
        priority: 'Routine',
        duration: 30,
        date: new Date().toISOString().split('T')[0],
        time: '',
        doctorId: role === 'doctor' ? user?.id : '',
        reason: '',
        notes: ''
      })
      setSelectedPatient(null)
      onAppointmentCreated?.()
    } catch {
      toast.error('Failed to schedule')
    } finally {
      setIsSubmitting(false)
    }
  }

  // --- Render Helpers ---

  const renderSlotGrid = () => (
    <div className="grid grid-cols-4 md:grid-cols-6 gap-2 mt-2">
      {slots.map((slot) => {
        const isSelected = selectedTime === slot.time
        return (
          <button
            key={slot.time}
            type="button"
            disabled={slot.isBusy || isSubmitting}
            onClick={() => setValue('time', slot.time)}
            className={`
                    text-xs py-2 px-1 rounded border transition-all
                    ${isSelected
                ? 'bg-blue-600 text-white border-blue-600 shadow-md transform scale-105'
                : slot.isBusy
                  ? 'bg-slate-100 text-slate-400 border-slate-100 cursor-not-allowed'
                  : 'bg-white hover:bg-blue-50 border-slate-200 text-slate-700 hover:border-blue-200'
              }
                `}
          >
            {slot.time}
          </button>
        )
      })}
    </div>
  )

  const ContentWrapper = isDialog ? 'div' : Card
  const BodyWrapper = isDialog ? 'div' : CardContent

  return (
    <ContentWrapper className={isDialog ? "p-0 border-0" : "w-full max-w-6xl mx-auto border-0 shadow-none bg-transparent"}>
      {!isDialog && (
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">Book Appointment</h1>
            <p className="text-slate-500">New entry</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline">Check Schedule</Button>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

          {/* LEFT COLUMN: Patient Context */}
          <div className="lg:col-span-4 space-y-6">

            {/* 1. Patient Finder */}
            <Card className="border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
              <CardHeader className="bg-slate-50/50 dark:bg-slate-900/50 pb-4">
                <CardTitle className="text-base flex items-center gap-2">
                  <User className="h-4 w-4 text-slate-500" />
                  Patient Details
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-4">
                {!selectedPatient ? (
                  <div className="space-y-3">
                    <Label>Find Patient</Label>
                    <PatientSearch
                      onPatientSelect={(patient) => {
                        setSelectedPatient(patient)
                        setValue('patientId', patient.id)
                      }}
                      showRecent={false}
                    />
                    <div className="p-4 rounded-lg border border-dashed text-center text-sm text-muted-foreground bg-slate-50/50">
                      Search by Name, UHID or Mobile
                    </div>
                  </div>
                ) : (
                  <div className="relative">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="absolute -top-2 -right-2 h-8 w-8 rounded-full"
                      onClick={() => { setSelectedPatient(null); setValue('patientId', ''); }}
                    >
                      ×
                    </Button>
                    <div className="flex flex-col items-center text-center p-2">
                      <Avatar className="h-20 w-20 mb-3 border-4 border-white shadow-sm">
                        <AvatarFallback className="text-xl bg-blue-100 text-blue-700">
                          {selectedPatient.personalDetails.fullName.slice(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <h3 className="font-bold text-lg">{selectedPatient.personalDetails.fullName}</h3>
                      <p className="text-sm text-muted-foreground mb-4">{selectedPatient.uhd}</p>

                      <div className="grid grid-cols-2 gap-2 w-full text-sm">
                        <div className="p-2 bg-slate-50 rounded border">
                          <span className="block text-xs text-muted-foreground">Age/Gender</span>
                          <span className="font-medium">{selectedPatient.personalDetails.age}y / {selectedPatient.personalDetails.gender}</span>
                        </div>
                        <div className="p-2 bg-slate-50 rounded border">
                          <span className="block text-xs text-muted-foreground">Blood Type</span>
                          <span className="font-medium">{selectedPatient.personalDetails.bloodGroup || '-'}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
                {errors.patientId && <p className="text-sm text-red-500">{errors.patientId.message}</p>}
              </CardContent>
            </Card>

            {/* 2. Visit Reasons (Moved to left for logical flow: WHO -> WHY -> WHERE/WHEN) */}
            <Card className="border-slate-200 dark:border-slate-800 shadow-sm">
              <CardHeader className="bg-slate-50/50 dark:bg-slate-900/50 pb-4">
                <CardTitle className="text-base flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 text-slate-500" />
                  Visit Context
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-4">
                <div className="space-y-2">
                  <Label>Appointment Type</Label>
                  <Select value={watch('type')} onValueChange={(v: any) => setValue('type', v)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Consultation">Consultation</SelectItem>
                      <SelectItem value="Follow-up">Follow-up</SelectItem>
                      <SelectItem value="Procedure">Procedure</SelectItem>
                      <SelectItem value="Emergency">Emergency</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Priority</Label>
                  <Select value={watch('priority')} onValueChange={(v: any) => setValue('priority', v)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Routine">Routine</SelectItem>
                      <SelectItem value="Urgent">Urgent</SelectItem>
                      <SelectItem value="Emergency">Emergency</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Reason *</Label>
                  <Textarea placeholder="e.g. Fever, Checkup..." {...register('reason')} className="resize-none" rows={3} />
                  {errors.reason && <p className="text-sm text-red-500">{errors.reason.message}</p>}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* RIGHT COLUMN: Resource & Time */}
          <div className="lg:col-span-8 space-y-6">

            {/* 3. Resource Selection */}
            <Card className="border-slate-200 dark:border-slate-800 shadow-sm">
              <CardHeader className="bg-slate-50/50 dark:bg-slate-900/50 pb-4">
                <CardTitle className="text-base flex items-center gap-2">
                  <Stethoscope className="h-4 w-4 text-slate-500" />
                  Clinical Resource
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                {role !== 'doctor' ? (
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-3">
                      <Label>Department</Label>
                      {/* Mock Dept Selector */}
                      <div className="space-y-2">
                        {DEPARTMENTS.slice(0, 4).map(dept => (
                          <div
                            key={dept}
                            onClick={() => { setSelectedDept(dept); setValue('doctorId', ''); }}
                            className={`
                                                    p-3 rounded-lg border cursor-pointer flex items-center gap-2 transition-all
                                                    ${selectedDept === dept ? 'bg-blue-50 border-blue-200 ring-1 ring-blue-200' : 'hover:bg-slate-50'}
                                                `}
                          >
                            <div className={`h-2 w-2 rounded-full ${selectedDept === dept ? 'bg-blue-500' : 'bg-slate-300'}`} />
                            <span className={`text-sm ${selectedDept === dept ? 'font-medium text-blue-700' : 'text-slate-600'}`}>{dept}</span>
                          </div>
                        ))}
                        <Select value={selectedDept} onValueChange={setSelectedDept}>
                          <SelectTrigger className="w-full mt-2">
                            <SelectValue placeholder="More Departments" />
                          </SelectTrigger>
                          <SelectContent>
                            {DEPARTMENTS.slice(4).map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <Label>Available Doctors</Label>
                      <ScrollArea className="h-[250px] pr-4">
                        <div className="space-y-2">
                          {filteredDoctors.length > 0 ? filteredDoctors.map(doc => (
                            <div
                              key={doc.id}
                              onClick={() => setValue('doctorId', doc.id)}
                              className={`
                                                        p-3 rounded-lg border cursor-pointer transition-all flex items-center gap-3
                                                        ${selectedDoctorId === doc.id ? 'bg-green-50 border-green-200 ring-1 ring-green-200' : 'hover:bg-slate-50'}
                                                    `}
                            >
                              <Avatar className="h-10 w-10 border">
                                <AvatarFallback className="bg-white text-slate-700">{doc.image}</AvatarFallback>
                              </Avatar>
                              <div>
                                <div className={`text-sm font-medium ${selectedDoctorId === doc.id ? 'text-green-800' : 'text-slate-900'}`}>{doc.name}</div>
                                <div className="text-xs text-muted-foreground flex items-center gap-1">
                                  <MapPin className="h-3 w-3" /> Cabin {doc.cabin}
                                </div>
                              </div>
                              {selectedDoctorId === doc.id && <Check className="ml-auto h-4 w-4 text-green-600" />}
                            </div>
                          )) : (
                            <div className="text-sm text-muted-foreground p-4 bg-slate-50 rounded border border-dashed text-center">
                              No doctors available in this department for today.
                            </div>
                          )}
                        </div>
                      </ScrollArea>
                      {errors.doctorId && <p className="text-sm text-red-500">{errors.doctorId.message}</p>}
                    </div>
                  </div>
                ) : (
                  <div className="p-4 bg-blue-50 text-blue-800 rounded-md border border-blue-100 flex items-center gap-3">
                    <Avatar className="h-10 w-10 bg-blue-200 text-blue-800">
                      <AvatarFallback>{user?.name?.slice(0, 2)}</AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="font-semibold">Booking for Self</div>
                      <div className="text-xs opacity-80">You are logged in as {user?.name}</div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* 4. Slot Selection */}
            <Card className="border-slate-200 dark:border-slate-800 shadow-sm">
              <CardHeader className="bg-slate-50/50 dark:bg-slate-900/50 pb-4">
                <CardTitle className="text-base flex items-center gap-2">
                  <Clock className="h-4 w-4 text-slate-500" />
                  Date & Time Slot
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="grid md:grid-cols-3 gap-6">
                  <div className="md:col-span-1 space-y-2">
                    <Label>Select Date</Label>
                    <Input
                      type="date"
                      {...register('date')}
                      min={new Date().toISOString().split('T')[0]}
                      className="block"
                    />
                    <div className="mt-4 p-3 bg-yellow-50 border border-yellow-100 rounded-md text-xs text-yellow-800">
                      <span className="font-semibold block mb-1">Note:</span>
                      Slots marked in gray are already booked or unavailable.
                    </div>
                  </div>
                  <div className="md:col-span-2">
                    <Label className="mb-2 block">Available Slots ({slots.filter(s => !s.isBusy).length})</Label>
                    <ScrollArea className="h-[200px] pr-2">
                      {selectedDoctorId || role === 'doctor' ? (
                        <>
                          <div className="mb-2 text-xs font-semibold text-slate-500 uppercase tracking-wider">Morning</div>
                          {renderSlotGrid()}
                        </>
                      ) : (
                        <div className="h-full flex flex-col items-center justify-center text-muted-foreground text-sm p-4 border border-dashed rounded bg-slate-50">
                          <Stethoscope className="h-8 w-8 mb-2 opacity-50" />
                          Please select a doctor first to view their availability.
                        </div>
                      )}

                    </ScrollArea>
                    {errors.time && <p className="text-sm text-red-500 mt-2">{errors.time.message}</p>}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* 5. Footer Actions */}
            <div className="flex justify-end pt-4">
              {isDialog ? (
                <Button type="submit" size="lg" className="bg-blue-600 hover:bg-blue-700 w-full" disabled={isSubmitting}>
                  {isSubmitting ? 'Confirming...' : 'Confirm Booking'}
                </Button>
              ) : (
                <div className="flex gap-4 w-full md:w-auto">
                  <Button variant="outline" type="button" size="lg" className="flex-1 md:flex-none">Cancel</Button>
                  <Button type="submit" size="lg" className="bg-blue-600 hover:bg-blue-700 flex-1 md:flex-none" disabled={isSubmitting}>
                    {isSubmitting ? 'Booking...' : 'Confirm Appointment'}
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </form>
    </ContentWrapper>
  )
}
