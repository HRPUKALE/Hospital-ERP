import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { patientService } from '@/services/mock/patientService'
import { usePatientStore } from '@/store/patientStore'
import { usePermissions } from '@/hooks/usePermissions'
import { useAuthStore } from '@/store/authStore'
import { EMRTimeline } from '@/features/consultation/components/EMRTimeline'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { LoadingSpinner } from '@/components/shared/LoadingSpinner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Search, FileText, User, ArrowRight, Activity, Calendar } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'

export function EMRLandingPage() {
  const { patientId } = useParams<{ patientId?: string }>()
  const navigate = useNavigate()
  const currentPatient = usePatientStore((state) => state.currentPatient)
  const { role } = usePermissions()
  const user = useAuthStore((state) => state.user)
  const [searchTerm, setSearchTerm] = useState('')

  // 1. Fetch specific patient if ID is in URL
  const { data: patient, isLoading: isLoadingPatient, error } = useQuery({
    queryKey: ['patient', patientId, role, user?.id],
    queryFn: () => patientId ? patientService.getById(patientId, role || undefined, user?.id) : null,
    enabled: !!patientId,
  })

  // 2. Fetch "My Patients" list for the dashboard view
  const { data: allPatients = [], isLoading: isLoadingList } = useQuery({
    queryKey: ['my-patients', role, user?.id],
    queryFn: () => patientService.getAll(role || undefined, user?.id),
    enabled: !patientId,
  })

  const displayPatient = patient || (patientId ? null : currentPatient)

  // Filter patients: If nurse, only show assigned patients. If doctor/admin, show all (or their own logic).
  // Mocking 'nurse-1' assignment logic to match Dashboard.
  const currentNurseId = 'nurse-1'

  // Create a filtered list based on Role
  const myPatients = role === 'nurse'
    ? allPatients.filter((p, index) => {
      // Mock Filter: Assign specific patients to nurse-1 for demo purposes
      // In real app, 'p.assignedNurseId' would be checked
      // For now, let's say the first 3 patients in the list are mine
      // ensuring we see a subset (e.g. 3-4 patients) instead of 1000
      return index < 4
    })
    : allPatients


  // Filter patients for the search within the filtered list
  const filteredPatients = myPatients.filter(p =>
    p.personalDetails.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.uhd.toLowerCase().includes(searchTerm.toLowerCase())
  )

  if (isLoadingPatient) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <LoadingSpinner />
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Card className="max-w-md border-red-200 bg-red-50">
          <CardContent className="py-8 text-center text-red-800">
            <h3 className="font-bold mb-2">Access Denied</h3>
            <p>{error instanceof Error ? error.message : 'You do not have permission to view this patient'}</p>
            <Button variant="outline" className="mt-4 border-red-300 hover:bg-red-100" onClick={() => navigate('/emr')}>
              Return to EMR Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  // VIEW 1: SPECIFIC PATIENT EMR
  if (displayPatient && patientId) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <FileText className="h-6 w-6 text-blue-600" />
              EMR: {displayPatient.personalDetails.fullName}
            </h1>
            <p className="text-muted-foreground">
              {displayPatient.personalDetails.age}y/{displayPatient.personalDetails.gender} • PID: {displayPatient.uhd}
            </p>
          </div>
          <Button variant="outline" onClick={() => navigate(-1)}>
            Back
          </Button>
        </div>

        <EMRTimeline patientId={displayPatient.id} />
      </div>
    )
  }

  // VIEW 2: DOCTOR'S EMR DASHBOARD (Patient List)
  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">Patient EMR Records</h1>
          <p className="text-muted-foreground">Access medical history and clinical notes for your patients</p>
        </div>
        <div className="w-full md:w-auto">
          <Button onClick={() => navigate('/patients')} variant="outline">
            <User className="mr-2 h-4 w-4" /> Patient Directory
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-4">
        {/* Stats Cards */}
        <Card className="bg-blue-50 dark:bg-blue-900/20 border-blue-100 dark:border-blue-900">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 bg-blue-100 dark:bg-blue-800 rounded-full text-blue-600 dark:text-blue-300">
              <User className="h-5 w-5" />
            </div>
            <div>
              <div className="text-2xl font-bold text-blue-700 dark:text-blue-300">{myPatients.length}</div>
              <div className="text-xs text-blue-600/80 font-medium">My Patients</div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-green-50 dark:bg-green-900/20 border-green-100 dark:border-green-900">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 bg-green-100 dark:bg-green-800 rounded-full text-green-600 dark:text-green-300">
              <Activity className="h-5 w-5" />
            </div>
            <div>
              <div className="text-2xl font-bold text-green-700 dark:text-green-300">{myPatients.length}</div>
              <div className="text-xs text-green-600/80 font-medium">Active IPD</div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <CardTitle>My Patients</CardTitle>
            <div className="relative w-full md:w-72">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name or ID..."
                className="pl-8"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoadingList ? (
            <div className="space-y-3">
              {[1, 2, 3].map(i => <div key={i} className="h-12 bg-slate-100 animate-pulse rounded" />)}
            </div>
          ) : filteredPatients.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <User className="h-12 w-12 mx-auto mb-2 opacity-20" />
              <p>No patients found matching your search.</p>
            </div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Patient</TableHead>
                    <TableHead>Last Visit</TableHead>
                    <TableHead>Condition</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredPatients.map((patient) => (
                    <TableRow key={patient.id} className="cursor-pointer hover:bg-slate-50" onClick={() => navigate(`/emr/${patient.id}`)}>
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
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Calendar className="h-3.5 w-3.5" />
                          {new Date().toLocaleDateString()}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-xs font-normal">
                          Routine Checkup
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button size="sm" variant="ghost" className="text-blue-600 hover:text-blue-700 hover:bg-blue-50">
                          View Records <ArrowRight className="ml-1 h-3.5 w-3.5" />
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
