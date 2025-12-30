import { useState, useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { patientService } from '@/services/mock/patientService'
import { usePatientStore } from '@/store/patientStore'
import { usePermissions } from '@/hooks/usePermissions'
import { useAuthStore } from '@/store/authStore'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { useNavigate } from 'react-router-dom'
import { Search, Plus, FileText, CalendarPlus, Receipt, User2, ShieldCheck } from 'lucide-react'
import { useDebounce } from '@/hooks/useDebounce'
import { Pagination } from '@/components/ui/pagination'

export function PatientListPage() {
  const [searchQuery, setSearchQuery] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const ITEMS_PER_PAGE = 10
  const debouncedQuery = useDebounce(searchQuery, 300)
  const navigate = useNavigate()
  const setCurrentPatient = usePatientStore((state) => state.setCurrentPatient)
  const addToRecent = usePatientStore((state) => state.addToRecent)
  const { role } = usePermissions()
  const user = useAuthStore((state) => state.user)

  const { data: patients = [], isLoading, error } = useQuery({
    queryKey: ['patients', debouncedQuery, role, user?.id],
    queryFn: () => {
      if (debouncedQuery) {
        return patientService.search(debouncedQuery, role || undefined, user?.id)
      } else {
        return patientService.getAll(role || undefined, user?.id, user?.departmentId)
      }
    },
  })

  // Reset to first page when search changes
  useEffect(() => {
    setCurrentPage(1)
  }, [debouncedQuery])

  const totalPages = Math.ceil(patients.length / ITEMS_PER_PAGE) || 1
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE
  const paginatedPatients = patients.slice(startIndex, startIndex + ITEMS_PER_PAGE)

  const handlePatientClick = (patient: any) => {
    setCurrentPatient(patient)
    addToRecent(patient)
    navigate(`/patients/${patient.id}`)
  }

  const canRegister = role === 'receptionist' || role === 'hospital-admin' || role === 'nurse' || role === 'doctor'

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4">
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl sm:text-3xl font-bold">{role === 'doctor' ? 'My Patients' : 'Patients'}</h1>
          <p className="text-sm sm:text-base text-muted-foreground">
            {role === 'doctor' ? 'Patients under your care' : 'Manage patient records'}
          </p>
        </div>
        {canRegister && (
          <Button onClick={() => navigate('/patients/register')} className="w-full sm:w-auto">
            <Plus className="mr-2 h-4 w-4" />
            <span className="hidden sm:inline">Register New Patient</span>
            <span className="sm:hidden">Register</span>
          </Button>
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Search Patients</CardTitle>
          <CardDescription>
            {role === 'doctor'
              ? 'Search the global hospital directory by name, UHD, or mobile...'
              : 'Search by name, UHD, or mobile number'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search patients..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{searchQuery ? 'Search Results' : (role === 'doctor' ? 'Recent Patients' : 'Patient List')}</CardTitle>
          <CardDescription>{patients.length} patients found</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8">
              <div className="text-muted-foreground">Loading patients...</div>
            </div>
          ) : error ? (
            <div className="text-center py-8">
              <div className="text-red-500 mb-2">Error loading patients</div>
              <div className="text-sm text-muted-foreground">{error instanceof Error ? error.message : 'Unknown error'}</div>
            </div>
          ) : patients.length === 0 ? (
            <div className="text-center py-8">
              <div className="text-muted-foreground mb-4">
                {role === 'doctor' && !searchQuery
                  ? 'No patients assigned to you yet. Use search to find a patient.'
                  : 'No patients found'}
              </div>
              {canRegister && (
                <Button onClick={() => navigate('/patients/register')}>
                  <Plus className="mr-2 h-4 w-4" />
                  Register First Patient
                </Button>
              )}
            </div>
          ) : (
            <div className="space-y-2">
              {paginatedPatients.map((patient) => (
                <div
                  key={patient.id}
                  className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-3 sm:p-4 border rounded-lg hover:bg-accent group transition-colors gap-2 sm:gap-4 cursor-pointer"
                  onClick={() => handlePatientClick(patient)}
                >
                  <div className="flex-1 min-w-0 flex items-start gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0">
                      <User2 className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-sm sm:text-base truncate">{patient.personalDetails?.fullName || 'Unknown Patient'}</span>
                        {patient.isMLC && (
                          <span className="bg-red-100 text-red-700 text-[10px] px-1.5 py-0.5 rounded font-bold border border-red-200 uppercase">MLC</span>
                        )}
                        {patient.abhaNumber && (
                          <span className="bg-green-100 text-green-700 text-[10px] px-1.5 py-0.5 rounded font-bold border border-green-200 flex items-center gap-0.5">
                            <ShieldCheck className="h-3 w-3" /> ABHA
                          </span>
                        )}
                      </div>
                      <div className="text-xs sm:text-sm text-muted-foreground flex flex-wrap gap-1 sm:gap-2 items-center">
                        <span className="font-mono text-xs bg-muted px-1 rounded">{patient.uhd || 'N/A'}</span>
                        <span className="hidden sm:inline text-muted-foreground/30">•</span>
                        <span>{patient.personalDetails?.gender} • {patient.personalDetails?.age}Y</span>
                        <span className="hidden sm:inline text-muted-foreground/30">•</span>
                        <span>{patient.contact?.mobile || 'N/A'}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-muted-foreground hover:text-primary"
                      title="New Appointment"
                      onClick={(e) => {
                        e.stopPropagation();
                        // Navigate to appointment with patient pre-selected
                        navigate('/appointments', { state: { patientId: patient.id } });
                      }}
                    >
                      <CalendarPlus className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-muted-foreground hover:text-primary"
                      title="New Invoice"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate('/billing', { state: { patientId: patient.id } });
                      }}
                    >
                      <Receipt className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-muted-foreground hover:text-primary"
                      title="View EMR"
                      onClick={(e) => {
                        e.stopPropagation();
                        handlePatientClick(patient);
                      }}
                    >
                      <FileText className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
              <div className="pt-4 border-t">
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={setCurrentPage}
                  itemsPerPage={ITEMS_PER_PAGE}
                  totalItems={patients.length}
                />
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
