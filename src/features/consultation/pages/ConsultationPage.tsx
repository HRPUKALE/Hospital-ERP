import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { PrescriptionBuilder } from '../components/PrescriptionBuilder'
import { OrderPanel } from '../components/OrderPanel'
import { SOAPEditor } from '../components/SOAPEditor'
import { EMRTimeline } from '../components/EMRTimeline'
import { usePatientStore } from '@/store/patientStore'
import { patientService } from '@/services/mock/patientService'
import { VitalSignsDisplay } from '@/components/medical/VitalSignsDisplay'
import { AllergyList } from '@/components/medical/AllergyBadge'
import { useConsultation } from '../hooks/useConsultation'
import { usePermissions } from '@/hooks/usePermissions'
import { useAuthStore } from '@/store/authStore'
import { Save, ArrowLeft, User, Calendar, Activity, FileText, History, AlertTriangle, Search, Play, Stethoscope } from 'lucide-react'
import { LoadingSpinner } from '@/components/shared/LoadingSpinner'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import React from 'react'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'

export function ConsultationPage() {
  const { patientId } = useParams<{ patientId?: string }>()
  const navigate = useNavigate()
  const currentPatient = usePatientStore((state) => state.currentPatient)
  const { role } = usePermissions()
  const user = useAuthStore((state) => state.user)
  const [activeTab, setActiveTab] = useState('overview')
  const [followUpDate, setFollowUpDate] = useState('1 week')
  const [searchTerm, setSearchTerm] = useState('')

  // If patientId is in URL, fetch that patient
  const { data: urlPatient, isLoading, error } = useQuery({
    queryKey: ['patient', patientId, role, user?.id],
    queryFn: () => patientId ? patientService.getById(patientId, role || undefined, user?.id) : null,
    enabled: !!patientId,
  })

  // Fetch "My Patients" for the dashboard view
  const { data: myPatients = [], isLoading: isLoadingList } = useQuery({
    queryKey: ['my-patients-consult', role, user?.id],
    queryFn: () => patientService.getAll(role || undefined, user?.id),
    enabled: !patientId,
  })

  // Update patient store when patient data is loaded
  React.useEffect(() => {
    if (urlPatient) {
      usePatientStore.getState().setCurrentPatient(urlPatient)
    }
  }, [urlPatient])

  const displayPatient = urlPatient || (patientId ? null : currentPatient)

  // Logic hook only needed if we have a patient
  const consultationLogic = useConsultation(displayPatient?.id)

  // Filter patients for dashboard
  const filteredPatients = myPatients.filter(p =>
    p.personalDetails.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.uhd.toLowerCase().includes(searchTerm.toLowerCase())
  )

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner />
      </div>
    )
  }

  // Error state for permissions
  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="max-w-md border-red-200 bg-red-50">
          <CardHeader>
            <CardTitle className="text-red-700">Access Denied</CardTitle>
            <CardDescription className="text-red-600">
              {error instanceof Error ? error.message : 'You do not have permission to view this patient'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" className="border-red-200 text-red-700 hover:bg-red-100" onClick={() => navigate('/patients')}>
              Go Back to Patients
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  const onSaveConsultation = () => {
    consultationLogic.handleSave()
  }

  // VIEW 1: CONSULTATION DASHBOARD (No patient selected)
  if (!patientId) {
    return (
      <div className="space-y-6 animate-in fade-in duration-500 p-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">Consultation Desk</h1>
            <p className="text-muted-foreground">Select a patient to begin their clinical assessment</p>
          </div>
          <div className="w-full md:w-auto">
            <Button onClick={() => navigate('/appointments')} variant="outline">
              <Calendar className="mr-2 h-4 w-4" /> View Schedule
            </Button>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <Card className="bg-indigo-50 dark:bg-indigo-900/20 border-indigo-100 dark:border-indigo-900">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="p-2 bg-indigo-100 dark:bg-indigo-800 rounded-full text-indigo-600 dark:text-indigo-300">
                <Stethoscope className="h-5 w-5" />
              </div>
              <div>
                <div className="text-2xl font-bold text-indigo-700 dark:text-indigo-300">{myPatients.length}</div>
                <div className="text-xs text-indigo-600/80 font-medium">Patients in Queue</div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <CardTitle>Waiting Room</CardTitle>
              <div className="relative w-full md:w-72">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search patient..."
                  className="pl-8"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {filteredPatients.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <User className="h-12 w-12 mx-auto mb-2 opacity-20" />
                <p>No patients found.</p>
              </div>
            ) : (
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Patient</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Visit Type</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredPatients.map((patient) => (
                      <TableRow key={patient.id} className="group cursor-pointer hover:bg-slate-50" onClick={() => navigate(`/consultation/${patient.id}`)}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <Avatar className="h-9 w-9">
                              <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${patient.id}`} />
                              <AvatarFallback>{patient.personalDetails.fullName.slice(0, 2).toUpperCase()}</AvatarFallback>
                            </Avatar>
                            <div>
                              <div className="font-medium text-sm">{patient.personalDetails.fullName}</div>
                              <div className="text-xs text-muted-foreground">{patient.uhd}</div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary" className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">
                            Waiting
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm text-muted-foreground">OPD Visit</div>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button size="sm" className="bg-blue-600 text-white hover:bg-blue-700 opacity-0 group-hover:opacity-100 transition-opacity">
                            Start <Play className="ml-1 h-3 w-3" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    )
  }

  // VIEW 2: ACTIVE CONSULTATION WORKSPACE
  return (
    <div className="h-[calc(100vh-4rem)] flex flex-col animate-in fade-in duration-300 overflow-hidden">
      {/* Header - Compact */}
      <div className="flex items-center justify-between px-6 py-3 border-b bg-white dark:bg-slate-950 flex-shrink-0 z-10">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate('/consultation')}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-xl font-bold flex items-center gap-2">
              Clinical Workspace
              {displayPatient && <span className="text-muted-foreground font-normal">| {displayPatient.personalDetails.fullName} ({displayPatient.personalDetails.age}y/{displayPatient.personalDetails.gender})</span>}
            </h1>
          </div>
        </div>

        {displayPatient && (
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Label className="text-xs text-muted-foreground uppercase font-semibold">Follow Up:</Label>
              <Select value={followUpDate} onValueChange={setFollowUpDate}>
                <SelectTrigger className="h-8 w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="No follow up">None</SelectItem>
                  <SelectItem value="3 days">3 Days</SelectItem>
                  <SelectItem value="1 week">1 Week</SelectItem>
                  <SelectItem value="2 weeks">2 Weeks</SelectItem>
                  <SelectItem value="1 month">1 Month</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button onClick={onSaveConsultation} disabled={consultationLogic.isSaving} className="bg-blue-600 hover:bg-blue-700 shadow-sm">
              <Save className="mr-2 h-4 w-4" />
              {consultationLogic.isSaving ? 'Saving...' : 'Finish & Save'}
            </Button>
          </div>
        )}
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Left Panel - Active Work - Scrollable */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">

          {/* 1. SOAP Section (Primary) */}
          <section>
            <div className="mb-2 flex items-center gap-2 text-blue-800 dark:text-blue-400 font-semibold text-sm uppercase tracking-wider">
              <FileText className="h-4 w-4" /> Clinical Notes
            </div>
            <SOAPEditor
              initialNotes={consultationLogic.soapNotes}
              onSave={consultationLogic.setSoapNotes}
              patientId={displayPatient?.id}
            />
          </section>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            {/* 2. Prescription Section */}
            <section>
              <div className="mb-2 flex items-center gap-2 text-green-800 dark:text-green-400 font-semibold text-sm uppercase tracking-wider">
                <Activity className="h-4 w-4" /> Prescription
              </div>
              <Card className="shadow-sm border-l-4 border-l-green-500">
                <CardContent className="p-0">
                  <PrescriptionBuilder
                    onPrescriptionChange={consultationLogic.setPrescriptionItems}
                    patientAllergies={displayPatient?.medical.knownAllergies.map(a => a.name) || []}
                  />
                </CardContent>
              </Card>
            </section>

            {/* 3. Orders Section */}
            <section>
              <div className="mb-2 flex items-center gap-2 text-purple-800 dark:text-purple-400 font-semibold text-sm uppercase tracking-wider">
                <Activity className="h-4 w-4" /> Orders & Requests
              </div>
              <OrderPanel onOrdersChange={consultationLogic.setLabOrders} />
            </section>
          </div>
        </div>

        {/* Right Panel - Context & History - Sticky Sidebar */}
        <div className="w-[350px] xl:w-[400px] border-l bg-slate-50/50 dark:bg-slate-900/20 flex flex-col overflow-hidden hidden lg:flex">
          <div className="p-4 border-b bg-white dark:bg-slate-950 shadow-sm">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="w-full grid grid-cols-3">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="vitals">Vitals</TabsTrigger>
                <TabsTrigger value="history">History</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          <div className="flex-1 overflow-y-auto p-4">
            {activeTab === 'overview' && displayPatient && (
              <div className="space-y-4">
                <Card>
                  <CardHeader className="py-3 bg-red-50/50 dark:bg-red-900/10">
                    <CardTitle className="text-sm font-semibold flex items-center text-red-700 gap-2">
                      <AlertTriangle className="h-4 w-4" /> Allergies & Alerts
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-4">
                    <AllergyList allergies={displayPatient.medical.knownAllergies} />
                    {displayPatient.isMLC && (
                      <div className="mt-4 p-2 bg-red-100 text-red-800 text-xs font-bold rounded text-center border border-red-200">
                        MEDICO-LEGAL CASE
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="py-3">
                    <CardTitle className="text-sm">Recent Vitals</CardTitle>
                  </CardHeader>
                  <CardContent className="pt-4">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground text-xs block">BP</span>
                        <span className="font-medium">120/80</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground text-xs block">Pulse</span>
                        <span className="font-medium">72 bpm</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground text-xs block">Temp</span>
                        <span className="font-medium">37.2°C</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground text-xs block">SpO2</span>
                        <span className="font-medium">98%</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {activeTab === 'vitals' && (
              <VitalSignsDisplay
                vitals={{
                  temperature: 37.2,
                  bloodPressure: { systolic: 120, diastolic: 80 },
                  pulse: 72,
                  respiratoryRate: 18,
                  spO2: 98,
                }}
              />
            )}

            {activeTab === 'history' && displayPatient && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-sm">Past Visits</h3>
                  <Button variant="ghost" size="sm" className="h-6 text-xs">View All</Button>
                </div>
                <EMRTimeline patientId={displayPatient.id} />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
