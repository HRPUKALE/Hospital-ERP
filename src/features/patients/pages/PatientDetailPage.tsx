import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { patientService } from '@/services/mock/patientService'
import { PatientOverview } from '../components/PatientOverview'
import { EMRTimeline } from '@/features/consultation/components/EMRTimeline'
import { CalendarView } from '@/features/appointments/components/CalendarView'
import { InvoiceList } from '@/features/billing/components/InvoiceList'
import { ArrowLeft, Edit, FileText, Activity, CreditCard, Calendar, Clock } from 'lucide-react'
import { usePermissions } from '@/hooks/usePermissions'
import { useAuthStore } from '@/store/authStore'

export function PatientDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { role } = usePermissions()
  const user = useAuthStore((state) => state.user)
  const [activeTab, setActiveTab] = useState('overview')

  const { data: patient, isLoading } = useQuery({
    queryKey: ['patient', id],
    queryFn: () => id ? patientService.getById(id, role || undefined, user?.id) : null,
    enabled: !!id,
  })

  // Role-based view adjustments
  const showEMR = ['doctor', 'nurse', 'admin'].includes(role || '')
  const showBilling = ['admin', 'receptionist', 'accountant'].includes(role || '')

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="flex flex-col items-center gap-4">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
          <p className="text-muted-foreground">Loading patient details...</p>
        </div>
      </div>
    )
  }

  if (!patient) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4">
        <h2 className="text-2xl font-bold text-destructive">Patient Not Found</h2>
        <p className="text-muted-foreground">The requested patient could not be found or you do not have permission to view them.</p>
        <Button onClick={() => navigate('/patients')}>Back to Directory</Button>
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate('/patients')}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{patient.personalDetails.fullName}</h1>
            <p className="text-muted-foreground flex items-center gap-2">
              <span className="font-mono bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded text-xs">
                {patient.uhd}
              </span>
              • {patient.personalDetails.age}y/{patient.personalDetails.gender} • {patient.personalDetails.bloodGroup || 'Unknown'}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          {showEMR && (
            <Button variant="default" className="bg-blue-600 hover:bg-blue-700" onClick={() => navigate(`/consultation/${patient.id}`)}>
              <Activity className="mr-2 h-4 w-4" /> Start Consultation
            </Button>
          )}
          <Button variant="outline" onClick={() => navigate(`/patients/${patient.id}/edit`)}>
            <Edit className="mr-2 h-4 w-4" /> Edit Profile
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <div className="border-b overflow-x-auto">
          <TabsList className="h-auto p-0 bg-transparent space-x-6">
            <TabsTrigger
              value="overview"
              className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-2 py-3"
            >
              Overview
            </TabsTrigger>
            {showEMR && (
              <TabsTrigger
                value="emr"
                className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-2 py-3"
              >
                <FileText className="mr-2 h-4 w-4" /> EMR Timeline
              </TabsTrigger>
            )}
            <TabsTrigger
              value="appointments"
              className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-2 py-3"
            >
              <Calendar className="mr-2 h-4 w-4" /> Appointments
            </TabsTrigger>
            <TabsTrigger
              value="history"
              className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-2 py-3"
            >
              <Clock className="mr-2 h-4 w-4" /> History
            </TabsTrigger>
            {showBilling && (
              <TabsTrigger
                value="billing"
                className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-2 py-3"
              >
                <CreditCard className="mr-2 h-4 w-4" /> Billing
              </TabsTrigger>
            )}
          </TabsList>
        </div>

        <TabsContent value="overview" className="mt-6">
          <PatientOverview patient={patient} />
        </TabsContent>

        {showEMR && (
          <TabsContent value="emr" className="mt-6">
            <EMRTimeline patientId={patient.id} />
          </TabsContent>
        )}

        <TabsContent value="appointments" className="mt-6">
          <CalendarView patientId={patient.id} />
        </TabsContent>

        <TabsContent value="history" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Medical History</CardTitle>
              <CardDescription>Comprehensive record of past visits and treatments</CardDescription>
            </CardHeader>
            <CardContent>
              <EMRTimeline patientId={patient.id} />
            </CardContent>
          </Card>
        </TabsContent>

        {showBilling && (
          <TabsContent value="billing" className="mt-6">
            <InvoiceList patientId={patient.id} patientName={patient.personalDetails.fullName} />
          </TabsContent>
        )}
      </Tabs>
    </div>
  )
}
