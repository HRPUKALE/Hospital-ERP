import { usePermissions } from '@/hooks/usePermissions'
import { Navigate } from 'react-router-dom'
import { SuperAdminDashboard } from './SuperAdminDashboard'
import { HospitalAdminDashboard } from './HospitalAdminDashboard'
import { DoctorDashboard } from './DoctorDashboard'
import { NurseDashboard } from './NurseDashboard'
import { ReceptionistDashboard } from './ReceptionistDashboard'
import { PharmacistDashboard } from './PharmacistDashboard'
import { LabTechnicianDashboard } from './LabTechnicianDashboard'
import { PatientPortal } from './PatientPortal'

export function DashboardPage() {
  const { role } = usePermissions()

  const renderDashboard = () => {
    switch (role) {
      case 'super-admin':
        return <SuperAdminDashboard />
      case 'hospital-admin':
        return <HospitalAdminDashboard />
      case 'doctor':
        return <DoctorDashboard />
      case 'nurse':
        return <NurseDashboard />
      case 'receptionist':
        return <ReceptionistDashboard />
      case 'pharmacist':
        return <PharmacistDashboard />
      case 'lab-technician':
        return <LabTechnicianDashboard />
      case 'patient':
        return <PatientPortal />
      case 'charge-nurse':
        return <Navigate to="/charge-nurse/dashboard" replace />
      default:
        return (
          <div className="space-y-6">
            <div>
              <h1 className="text-3xl font-bold">Loading Dashboard...</h1>
              <p className="text-muted-foreground">Role: {role || 'Unknown'}</p>
            </div>
          </div>
        )
    }
  }

  return <>{renderDashboard()}</>
}

