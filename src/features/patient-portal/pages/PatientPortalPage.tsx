import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useAuthStore } from '@/store/authStore'
import { patientService } from '@/services/mock/patientService'
import { getAppointmentsByPatient } from '@/services/mock/appointmentData'
import { getPrescriptionsByPatient } from '@/services/mock/pharmacyService'
import { getLabOrdersByPatient } from '@/services/mock/labService'
import { getInvoicesByPatient } from '@/services/mock/billingService'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { formatCurrency, formatDate } from '@/lib/utils'
import { Calendar, Pill, FlaskConical, Receipt, User, FileText, History } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { MedicationHistory } from '../components/MedicationHistory'

export function PatientPortalPage() {
  const user = useAuthStore((state) => state.user)
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('overview')

  // Patient can only access their own data
  const patientId = user?.id || 'patient-1'

  const { data: patient, isLoading: patientLoading } = useQuery({
    queryKey: ['patient-portal', patientId],
    queryFn: () => patientService.getById(patientId, 'patient', patientId),
    enabled: !!patientId,
  })

  const { data: appointments = [] } = useQuery({
    queryKey: ['patient-appointments', patientId],
    queryFn: () => getAppointmentsByPatient(patientId),
    enabled: !!patientId,
  })

  const { data: prescriptions = [] } = useQuery({
    queryKey: ['patient-prescriptions', patientId],
    queryFn: () => getPrescriptionsByPatient(patientId),
    enabled: !!patientId,
  })

  const { data: labOrders = [] } = useQuery({
    queryKey: ['patient-lab-orders', patientId],
    queryFn: () => getLabOrdersByPatient(patientId),
    enabled: !!patientId,
  })

  const { data: invoices = [] } = useQuery({
    queryKey: ['patient-invoices', patientId],
    queryFn: () => getInvoicesByPatient(patientId),
    enabled: !!patientId,
  })

  const upcomingAppointments = appointments
    .filter(apt => new Date(apt.appointmentDate) >= new Date())
    .sort((a, b) => new Date(a.appointmentDate).getTime() - new Date(b.appointmentDate).getTime())
    .slice(0, 5)

  const activePrescriptions = prescriptions.filter(p =>
    p.status === 'Dispensed' || p.status === 'Partially Dispensed'
  )

  const pendingResults = labOrders.filter(order =>
    order.status === 'Pending' || order.status === 'In Progress'
  )

  const outstandingBills = invoices.filter(inv => inv.balance > 0)
  const totalOutstanding = outstandingBills.reduce((sum, inv) => sum + inv.balance, 0)

  if (patientLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-muted-foreground">Loading your health information...</div>
      </div>
    )
  }

  if (!patient) {
    return (
      <div className="space-y-6">
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">Patient information not found</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold">My Health Portal</h1>
        <p className="text-sm sm:text-base text-muted-foreground">Your personal health information and records</p>
      </div>

      {/* Quick Stats */}
      <div className="grid gap-3 sm:gap-4 grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Upcoming Appointments</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{upcomingAppointments.length}</div>
            <p className="text-xs text-muted-foreground">Next: {upcomingAppointments[0] ? formatDate(upcomingAppointments[0].appointmentDate) : 'None'}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Prescriptions</CardTitle>
            <Pill className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activePrescriptions.length}</div>
            <p className="text-xs text-muted-foreground">Currently taking</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Results</CardTitle>
            <FlaskConical className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingResults.length}</div>
            <p className="text-xs text-muted-foreground">Lab tests in progress</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Outstanding Bills</CardTitle>
            <Receipt className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(totalOutstanding)}</div>
            <p className="text-xs text-muted-foreground">{outstandingBills.length} unpaid invoices</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">
            <User className="mr-2 h-4 w-4" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="appointments">
            <Calendar className="mr-2 h-4 w-4" />
            Appointments
          </TabsTrigger>
          <TabsTrigger value="prescriptions">
            <Pill className="mr-2 h-4 w-4" />
            Prescriptions
          </TabsTrigger>
          <TabsTrigger value="medication-history">
            <History className="mr-2 h-4 w-4" />
            Medication History
          </TabsTrigger>
          <TabsTrigger value="lab-results">
            <FlaskConical className="mr-2 h-4 w-4" />
            Lab Results
          </TabsTrigger>
          <TabsTrigger value="billing">
            <Receipt className="mr-2 h-4 w-4" />
            Billing
          </TabsTrigger>
          <TabsTrigger value="profile">
            <FileText className="mr-2 h-4 w-4" />
            Profile
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Personal Information</CardTitle>
              <CardDescription>Your basic demographics</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Name:</span>
                <span className="font-medium">{patient.personalDetails.fullName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">UHD:</span>
                <span className="font-medium">{patient.uhd}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Date of Birth:</span>
                <span className="font-medium">{formatDate(patient.personalDetails.dateOfBirth)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Age:</span>
                <span className="font-medium">{patient.personalDetails.age} years</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Gender:</span>
                <span className="font-medium">{patient.personalDetails.gender}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Blood Group:</span>
                <span className="font-medium">{patient.personalDetails.bloodGroup}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Contact:</span>
                <span className="font-medium">{patient.contact?.mobile || 'N/A'}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Allergies</CardTitle>
              <CardDescription>Known allergies and reactions</CardDescription>
            </CardHeader>
            <CardContent>
              {patient.medical.knownAllergies.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {patient.medical.knownAllergies.map((allergy, idx) => (
                    <Badge key={idx} variant="destructive">{allergy.name}</Badge>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No known allergies</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="appointments" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>My Appointments</CardTitle>
              <CardDescription>Upcoming and past appointments</CardDescription>
            </CardHeader>
            <CardContent>
              {appointments.length === 0 ? (
                <p className="text-sm text-muted-foreground">No appointments found</p>
              ) : (
                <div className="space-y-2">
                  {appointments.slice(0, 10).map((apt) => (
                    <div key={apt.id} className="p-3 sm:p-4 border rounded-lg">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-0">
                        <div className="min-w-0 flex-1">
                          <div className="font-semibold text-sm sm:text-base">{formatDate(apt.appointmentDate)}</div>
                          <div className="text-xs sm:text-sm text-muted-foreground truncate">
                            {apt.doctorName} • {apt.type}
                          </div>
                        </div>
                        <Badge variant={apt.status === 'Completed' ? 'default' : 'secondary'} className="text-xs w-fit">
                          {apt.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="prescriptions" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>My Prescriptions</CardTitle>
              <CardDescription>Current and past medications</CardDescription>
            </CardHeader>
            <CardContent>
              {prescriptions.length === 0 ? (
                <p className="text-sm text-muted-foreground">No prescriptions found</p>
              ) : (
                <div className="space-y-2">
                  {prescriptions.slice(0, 10).map((prescription) => (
                    <div key={prescription.id} className="p-3 sm:p-4 border rounded-lg">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-0">
                        <div className="min-w-0 flex-1">
                          <div className="font-semibold text-sm sm:text-base truncate">{prescription.items?.[0]?.medicationName || 'Prescription'}</div>
                          <div className="text-xs sm:text-sm text-muted-foreground truncate">
                            Prescribed by {prescription.doctorName} • {formatDate(prescription.createdAt)}
                          </div>
                        </div>
                        <Badge variant={prescription.status === 'Dispensed' ? 'default' : 'secondary'} className="text-xs w-fit">
                          {prescription.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="medication-history" className="space-y-4">
          <MedicationHistory />
        </TabsContent>

        <TabsContent value="lab-results" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Lab Results</CardTitle>
              <CardDescription>Test results and reports</CardDescription>
            </CardHeader>
            <CardContent>
              {labOrders.length === 0 ? (
                <p className="text-sm text-muted-foreground">No lab results found</p>
              ) : (
                <div className="space-y-2">
                  {labOrders.slice(0, 10).map((order) => (
                    <div key={order.id} className="p-3 sm:p-4 border rounded-lg">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-0">
                        <div className="min-w-0 flex-1">
                          <div className="font-semibold text-sm sm:text-base truncate">{order.testName}</div>
                          <div className="text-xs sm:text-sm text-muted-foreground truncate">
                            Ordered: {formatDate(order.orderedAt)} • Status: {order.status}
                          </div>
                        </div>
                        <Badge variant={order.status === 'Completed' ? 'default' : 'secondary'} className="text-xs w-fit">
                          {order.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="billing" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Billing Information</CardTitle>
              <CardDescription>Invoices and payment history</CardDescription>
            </CardHeader>
            <CardContent>
              {invoices.length === 0 ? (
                <p className="text-sm text-muted-foreground">No invoices found</p>
              ) : (
                <div className="space-y-2">
                  {invoices.slice(0, 10).map((invoice) => (
                    <div key={invoice.id} className="p-3 sm:p-4 border rounded-lg">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-0">
                        <div className="min-w-0 flex-1">
                          <div className="font-semibold text-sm sm:text-base">Invoice #{invoice.invoiceNumber}</div>
                          <div className="text-xs sm:text-sm text-muted-foreground truncate">
                            {formatDate(invoice.createdAt)} • Balance: {formatCurrency(invoice.balance)}
                          </div>
                        </div>
                        {invoice.balance > 0 && (
                          <Button size="sm" onClick={() => navigate(`/billing?invoiceId=${invoice.id}`)} className="w-full sm:w-auto">
                            Pay Now
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="profile" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Update Contact Information</CardTitle>
              <CardDescription>Keep your contact details up to date</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium">Mobile Number</label>
                  <div className="mt-1 text-sm text-muted-foreground">{patient.contact?.mobile || 'N/A'}</div>
                </div>
                <div>
                  <label className="text-sm font-medium">Email</label>
                  <div className="mt-1 text-sm text-muted-foreground">{patient.contact?.email || 'N/A'}</div>
                </div>
                <div>
                  <label className="text-sm font-medium">Address</label>
                  <div className="mt-1 text-sm text-muted-foreground">
                    {patient.contact?.address?.current?.line1 || 'N/A'}
                  </div>
                </div>
                <Button variant="outline" className="w-full">
                  Update Contact Information
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}

