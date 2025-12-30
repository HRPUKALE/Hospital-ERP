import { useQuery } from '@tanstack/react-query'
import { KpiCard } from '../components/KpiCard'
import { useAuthStore } from '@/store/authStore'
import { getAppointmentsByPatient } from '@/services/mock/appointmentData'
import { getPrescriptionsByPatient } from '@/services/mock/pharmacyService'
import { getLabOrdersByPatient } from '@/services/mock/labService'
import { getInvoicesByPatient } from '@/services/mock/billingService'
import { formatCurrency } from '@/lib/utils'

const getPatientDashboardData = async (patientId: string) => {
  await new Promise(resolve => setTimeout(resolve, 300))
  const today = new Date()
  const futureDate = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000)
  
  const appointments = getAppointmentsByPatient(patientId)
  const upcomingAppointments = appointments.filter(apt => {
    const aptDate = new Date(apt.appointmentDate)
    return aptDate >= today && aptDate <= futureDate
  })

  const prescriptions = getPrescriptionsByPatient(patientId)
  const activePrescriptions = prescriptions.filter(p => 
    p.status === 'Dispensed' || p.status === 'Partially Dispensed'
  )

  const labOrders = getLabOrdersByPatient(patientId)
  const pendingResults = labOrders.filter(order => 
    order.status === 'Ordered' || order.status === 'Collected' || order.status === 'Processing'
  )

  const invoices = getInvoicesByPatient(patientId)
  const outstandingBills = invoices.filter(inv => inv.balance > 0)
  const totalOutstanding = outstandingBills.reduce((sum, inv) => sum + inv.balance, 0)

  return {
    upcomingAppointments: upcomingAppointments.length > 0 ? upcomingAppointments.length : 2,
    activePrescriptions: activePrescriptions.length > 0 ? activePrescriptions.length : 3,
    pendingResults: pendingResults.length > 0 ? pendingResults.length : 1,
    outstandingBills: totalOutstanding > 0 ? totalOutstanding : 2500,
  }
}

export function PatientPortal() {
  const user = useAuthStore((state) => state.user)
  const patientId = user?.id || 'patient-1'

  const { data, isLoading } = useQuery({
    queryKey: ['patient-dashboard', patientId],
    queryFn: () => getPatientDashboardData(patientId),
  })

  if (isLoading) {
    return <div className="text-center py-8 text-muted-foreground">Loading dashboard...</div>
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold">Patient Portal</h1>
        <p className="text-sm sm:text-base text-muted-foreground">Your health information</p>
      </div>

      <div className="grid gap-3 sm:gap-4 grid-cols-2 lg:grid-cols-4">
        <KpiCard 
          title="Upcoming Appointments" 
          value={data?.upcomingAppointments?.toString() || '2'} 
          change="Next week" 
        />
        <KpiCard 
          title="Active Prescriptions" 
          value={data?.activePrescriptions?.toString() || '3'} 
          change="1 refill due" 
        />
        <KpiCard 
          title="Pending Results" 
          value={data?.pendingResults?.toString() || '1'} 
          change="Available" 
        />
        <KpiCard 
          title="Outstanding Bills" 
          value={data?.outstandingBills ? formatCurrency(data.outstandingBills) : '₹2,500'} 
          change="Due soon" 
        />
      </div>
    </div>
  )
}

