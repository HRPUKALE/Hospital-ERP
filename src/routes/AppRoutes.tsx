import { lazy, Suspense } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { PrivateRoute } from './PrivateRoute'
import { RoleRoute } from './RoleRoute'
import { RoleBasedRedirect } from './RoleBasedRedirect'
import { AuthLayout } from '@/app/layout/AuthLayout'
import { RoleBasedLayout } from '@/app/layout/RoleBasedLayout'
import { LoadingSpinner } from '@/components/shared/LoadingSpinner'

// Lazy load pages for code splitting
const LoginPage = lazy(() => import('@/features/auth/pages/LoginPage').then(m => ({ default: m.LoginPage })))
const SuperAdminLoginPage = lazy(() => import('@/features/auth/pages/SuperAdminLoginPage').then(m => ({ default: m.SuperAdminLoginPage })))
const HospitalAdminLoginPage = lazy(() => import('@/features/auth/pages/HospitalAdminLoginPage').then(m => ({ default: m.HospitalAdminLoginPage })))
const MFAPage = lazy(() => import('@/features/auth/pages/MFAPage').then(m => ({ default: m.MFAPage })))
const DashboardPage = lazy(() => import('@/features/dashboard/pages/DashboardPage').then(m => ({ default: m.DashboardPage })))
const ChargeNurseDashboard = lazy(() => import('@/features/dashboard/pages/ChargeNurseDashboard').then(m => ({ default: m.ChargeNurseDashboard })))
const PatientListPage = lazy(() => import('@/features/patients/pages/PatientListPage').then(m => ({ default: m.PatientListPage })))
const PatientDetailPage = lazy(() => import('@/features/patients/pages/PatientDetailPage').then(m => ({ default: m.PatientDetailPage })))
const RegistrationPage = lazy(() => import('@/features/patients/pages/RegistrationPage').then(m => ({ default: m.RegistrationPage })))
const AppointmentSchedulePage = lazy(() => import('@/features/appointments/pages/SchedulePage').then(m => ({ default: m.AppointmentSchedulePage })))
const ConsultationPage = lazy(() => import('@/features/consultation/pages/ConsultationPage').then(m => ({ default: m.ConsultationPage })))
const EMRLandingPage = lazy(() => import('@/features/emr/pages/EMRLandingPage').then(m => ({ default: m.EMRLandingPage })))
const BillingPage = lazy(() => import('@/features/billing/pages/BillingPage').then(m => ({ default: m.BillingPage })))
const PharmacyDashboardPage = lazy(() => import('@/features/pharmacy/pages/PharmacyDashboardPage').then(m => ({ default: m.PharmacyDashboardPage })))
const InventoryPage = lazy(() => import('@/features/inventory/pages/InventoryPage').then(m => ({ default: m.InventoryPage })))
const WardManagementPage = lazy(() => import('@/features/wards/pages/WardManagementPage').then(m => ({ default: m.WardManagementPage })))
const StaffPage = lazy(() => import('@/features/staff/pages/StaffPage').then(m => ({ default: m.StaffPage })))
const ReportsPage = lazy(() => import('@/features/reports/pages/ReportsPage').then(m => ({ default: m.ReportsPage })))
const SettingsPage = lazy(() => import('@/features/settings/pages/SettingsPage').then(m => ({ default: m.SettingsPage })))
const AuditPage = lazy(() => import('@/features/audit/pages/AuditPage').then(m => ({ default: m.AuditPage })))
const LabDashboardPage = lazy(() => import('@/features/lab/pages/LabDashboardPage').then(m => ({ default: m.LabDashboardPage })))
const EmergencyRegistrationPage = lazy(() => import('@/features/patients/pages/EmergencyRegistrationPage').then(m => ({ default: m.EmergencyRegistrationPage })))
const NurseTasksPage = lazy(() => import('@/features/nurse/pages/NurseTasksPage').then(m => ({ default: m.NurseTasksPage })))
const PatientAssignmentPage = lazy(() => import('@/features/nurse/pages/PatientAssignmentPage').then(m => ({ default: m.PatientAssignmentPage })))
const HandoverPage = lazy(() => import('@/features/nurse/pages/HandoverPage').then(m => ({ default: m.HandoverPage })))
const AssignmentManagementPage = lazy(() => import('@/features/nurse/pages/AssignmentManagementPage').then(m => ({ default: m.AssignmentManagementPage })))
const WardBedMapPage = lazy(() => import('@/features/nurse/pages/WardBedMapPage').then(m => ({ default: m.WardBedMapPage })))
const ChargeNurseWardBedMapPage = lazy(() => import('@/features/nurse/pages/ChargeNurseWardBedMapPage').then(m => ({ default: m.ChargeNurseWardBedMapPage })))
const NurseWardBedMapPage = lazy(() => import('@/features/nurse/pages/NurseWardBedMapPage').then(m => ({ default: m.NurseWardBedMapPage })))
const PatientPortalPage = lazy(() => import('@/features/patient-portal/pages/PatientPortalPage').then(m => ({ default: m.PatientPortalPage })))
const AdmissionPage = lazy(() => import('@/features/ipd/pages/AdmissionPage').then(m => ({ default: m.AdmissionPage })))
const ProfilePage = lazy(() => import('@/features/auth/pages/ProfilePage').then(m => ({ default: m.ProfilePage })))

// Charge Nurse specific pages
const PatientAssignmentManagementPage = lazy(() => import('@/features/nurse/pages/PatientAssignmentManagementPage').then(m => ({ default: m.PatientAssignmentManagementPage })))
const EWSMonitoringPage = lazy(() => import('@/features/nurse/pages/EWSMonitoringPage').then(m => ({ default: m.EWSMonitoringPage })))
const IncidentManagementPage = lazy(() => import('@/features/nurse/pages/IncidentManagementPage').then(m => ({ default: m.IncidentManagementPage })))

export function AppRoutes() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route
        path="/login"
        element={
          <Suspense fallback={<LoadingSpinner />}>
            <LoginPage />
          </Suspense>
        }
      />
      <Route
        path="/superadmin-login"
        element={
          <Suspense fallback={<LoadingSpinner />}>
            <SuperAdminLoginPage />
          </Suspense>
        }
      />
      <Route
        path="/hospital-admin"
        element={
          <Suspense fallback={<LoadingSpinner />}>
            <HospitalAdminLoginPage />
          </Suspense>
        }
      />
      <Route
        path="/hospital-login"
        element={
          <Suspense fallback={<LoadingSpinner />}>
            <HospitalAdminLoginPage />
          </Suspense>
        }
      />
      <Route
        path="/mfa"
        element={
          <AuthLayout>
            <Suspense fallback={<LoadingSpinner />}>
              <MFAPage />
            </Suspense>
          </AuthLayout>
        }
      />

      {/* Protected Routes */}
      <Route
        element={
          <PrivateRoute>
            <RoleBasedLayout />
          </PrivateRoute>
        }
      >
        {/* Dashboard - All roles */}
        <Route path="/dashboard" element={
          <Suspense fallback={<LoadingSpinner />}>
            <DashboardPage />
          </Suspense>
        } />

        {/* User Profile - All Authenticated Users */}
        <Route path="/profile" element={
          <Suspense fallback={<LoadingSpinner />}>
            <ProfilePage />
          </Suspense>
        } />

        {/* Charge Nurse Dashboard */}
        <Route
          path="/charge-nurse/dashboard"
          element={
            <RoleRoute allowedRoles={['charge-nurse']}>
              <Suspense fallback={<LoadingSpinner />}>
                <ChargeNurseDashboard />
              </Suspense>
            </RoleRoute>
          }
        />

        {/* Patient Portal - ONLY for patients */}
        <Route
          path="/patient-portal"
          element={
            <RoleRoute allowedRoles={['patient']}>
              <Suspense fallback={<LoadingSpinner />}>
                <PatientPortalPage />
              </Suspense>
            </RoleRoute>
          }
        />

        {/* Patients - NOT for patients or super-admin (super-admin is platform admin, not clinical) */}
        <Route
          path="/patients"
          element={
            <RoleRoute allowedRoles={['doctor', 'nurse', 'receptionist', 'pharmacist', 'lab-technician', 'hospital-admin']}>
              <Suspense fallback={<LoadingSpinner />}>
                <PatientListPage />
              </Suspense>
            </RoleRoute>
          }
        />
        <Route
          path="/patients/:id"
          element={
            <RoleRoute allowedRoles={['doctor', 'nurse', 'receptionist', 'pharmacist', 'lab-technician', 'hospital-admin']}>
              <Suspense fallback={<LoadingSpinner />}>
                <PatientDetailPage />
              </Suspense>
            </RoleRoute>
          }
        />
        {/* Patient Registration - NOT for patients */}
        <Route
          path="/patients/register"
          element={
            <RoleRoute allowedRoles={['receptionist', 'hospital-admin', 'nurse', 'doctor']}>
              <Suspense fallback={<LoadingSpinner />}>
                <RegistrationPage />
              </Suspense>
            </RoleRoute>
          }
        />
        <Route
          path="/patients/register/emergency"
          element={
            <RoleRoute allowedRoles={['receptionist', 'hospital-admin', 'nurse', 'doctor']}>
              <Suspense fallback={<LoadingSpinner />}>
                <EmergencyRegistrationPage />
              </Suspense>
            </RoleRoute>
          }
        />

        {/* Appointments - NOT for patients or super-admin (super-admin is platform admin, not operational) */}
        <Route
          path="/appointments"
          element={
            <RoleRoute allowedRoles={['doctor', 'nurse', 'receptionist', 'hospital-admin']}>
              <Suspense fallback={<LoadingSpinner />}>
                <AppointmentSchedulePage />
              </Suspense>
            </RoleRoute>
          }
        />

        {/* Consultation - Doctor only */}
        <Route
          path="/consultation"
          element={
            <RoleRoute allowedRoles={['doctor']}>
              <Suspense fallback={<LoadingSpinner />}>
                <ConsultationPage />
              </Suspense>
            </RoleRoute>
          }
        />
        <Route
          path="/consultation/:patientId"
          element={
            <RoleRoute allowedRoles={['doctor']}>
              <Suspense fallback={<LoadingSpinner />}>
                <ConsultationPage />
              </Suspense>
            </RoleRoute>
          }
        />

        {/* Nurse Tasks */}
        <Route
          path="/nurse/tasks"
          element={
            <RoleRoute allowedRoles={['nurse']}>
              <Suspense fallback={<LoadingSpinner />}>
                <NurseTasksPage />
              </Suspense>
            </RoleRoute>
          }
        />

        {/* Nurse Patient Assignment */}
        <Route
          path="/nurse/patients"
          element={
            <RoleRoute allowedRoles={['nurse']}>
              <Suspense fallback={<LoadingSpinner />}>
                <PatientAssignmentPage />
              </Suspense>
            </RoleRoute>
          }
        />

        {/* Nurse Handover */}
        <Route
          path="/nurse/handover"
          element={
            <RoleRoute allowedRoles={['nurse', 'charge-nurse']}>
              <Suspense fallback={<LoadingSpinner />}>
                <HandoverPage />
              </Suspense>
            </RoleRoute>
          }
        />

        {/* Nurse Assignment Management (Charge Nurse) */}
        <Route
          path="/nurse/assign-patients"
          element={
            <RoleRoute allowedRoles={['nurse', 'hospital-admin']}>
              <Suspense fallback={<LoadingSpinner />}>
                <AssignmentManagementPage />
              </Suspense>
            </RoleRoute>
          }
        />

        {/* Charge Nurse Assignment Management */}
        <Route
          path="/charge-nurse/assign-patients"
          element={
            <RoleRoute allowedRoles={['charge-nurse', 'hospital-admin']}>
              <Suspense fallback={<LoadingSpinner />}>
                <AssignmentManagementPage />
              </Suspense>
            </RoleRoute>
          }
        />

        {/* Charge Nurse Ward Bed Map */}
        <Route
          path="/charge-nurse/ward-map"
          element={
            <RoleRoute allowedRoles={['charge-nurse', 'hospital-admin']}>
              <Suspense fallback={<LoadingSpinner />}>
                <ChargeNurseWardBedMapPage />
              </Suspense>
            </RoleRoute>
          }
        />

        {/* Regular Nurse Ward Bed Map (Read-only) */}
        <Route
          path="/nurse/ward-map"
          element={
            <RoleRoute allowedRoles={['nurse']}>
              <Suspense fallback={<LoadingSpinner />}>
                <NurseWardBedMapPage />
              </Suspense>
            </RoleRoute>
          }
        />

        {/* Charge Nurse - Patient Assignment Management */}
        <Route
          path="/charge-nurse/patient-assignments"
          element={
            <RoleRoute allowedRoles={['charge-nurse', 'hospital-admin']}>
              <Suspense fallback={<LoadingSpinner />}>
                <PatientAssignmentManagementPage />
              </Suspense>
            </RoleRoute>
          }
        />

        {/* Charge Nurse - EWS Monitoring */}
        <Route
          path="/charge-nurse/ews-monitoring"
          element={
            <RoleRoute allowedRoles={['charge-nurse', 'hospital-admin']}>
              <Suspense fallback={<LoadingSpinner />}>
                <EWSMonitoringPage />
              </Suspense>
            </RoleRoute>
          }
        />

        {/* Charge Nurse - Incident Management */}
        <Route
          path="/charge-nurse/incidents"
          element={
            <RoleRoute allowedRoles={['charge-nurse', 'hospital-admin']}>
              <Suspense fallback={<LoadingSpinner />}>
                <IncidentManagementPage />
              </Suspense>
            </RoleRoute>
          }
        />


        {/* EMR - Only for doctors and nurses */}
        <Route
          path="/emr"
          element={
            <RoleRoute allowedRoles={['doctor', 'nurse']}>
              <Suspense fallback={<LoadingSpinner />}>
                <EMRLandingPage />
              </Suspense>
            </RoleRoute>
          }
        />
        <Route
          path="/emr/:patientId"
          element={
            <RoleRoute allowedRoles={['doctor', 'nurse']}>
              <Suspense fallback={<LoadingSpinner />}>
                <EMRLandingPage />
              </Suspense>
            </RoleRoute>
          }
        />

        {/* Billing - Only for receptionist and hospital admin */}
        <Route
          path="/billing"
          element={
            <RoleRoute allowedRoles={['receptionist', 'hospital-admin']}>
              <Suspense fallback={<LoadingSpinner />}>
                <BillingPage />
              </Suspense>
            </RoleRoute>
          }
        />

        {/* Pharmacy - Only for pharmacists */}
        <Route
          path="/pharmacy"
          element={
            <RoleRoute allowedRoles={['pharmacist']}>
              <Suspense fallback={<LoadingSpinner />}>
                <PharmacyDashboardPage />
              </Suspense>
            </RoleRoute>
          }
        />

        {/* Lab - Only for lab technicians */}
        <Route
          path="/lab"
          element={
            <RoleRoute allowedRoles={['lab-technician']}>
              <Suspense fallback={<LoadingSpinner />}>
                <LabDashboardPage />
              </Suspense>
            </RoleRoute>
          }
        />

        {/* Inventory - Only for pharmacists and hospital admin */}
        <Route
          path="/inventory"
          element={
            <RoleRoute allowedRoles={['pharmacist', 'hospital-admin']}>
              <Suspense fallback={<LoadingSpinner />}>
                <InventoryPage />
              </Suspense>
            </RoleRoute>
          }
        />

        {/* Wards - Only for nurses and hospital admin */}
        <Route
          path="/wards"
          element={
            <RoleRoute allowedRoles={['nurse', 'charge-nurse', 'hospital-admin']}>
              <Suspense fallback={<LoadingSpinner />}>
                <WardManagementPage />
              </Suspense>
            </RoleRoute>
          }
        />

        {/* IPD Admission - Receptionist, Nurse, Admin */}
        <Route
          path="/ipd/admission"
          element={
            <RoleRoute allowedRoles={['receptionist', 'nurse', 'hospital-admin', 'charge-nurse']}>
              <Suspense fallback={<LoadingSpinner />}>
                <AdmissionPage />
              </Suspense>
            </RoleRoute>
          }
        />

        {/* Staff - Only for hospital admin and super admin */}
        <Route
          path="/staff"
          element={
            <RoleRoute allowedRoles={['hospital-admin', 'super-admin']}>
              <Suspense fallback={<LoadingSpinner />}>
                <StaffPage />
              </Suspense>
            </RoleRoute>
          }
        />

        {/* Reports - Only for hospital admin and super admin */}
        <Route
          path="/reports"
          element={
            <RoleRoute allowedRoles={['hospital-admin', 'super-admin']}>
              <Suspense fallback={<LoadingSpinner />}>
                <ReportsPage />
              </Suspense>
            </RoleRoute>
          }
        />

        {/* Settings - Hospital admins, super admins, and doctors */}
        <Route
          path="/settings"
          element={
            <RoleRoute allowedRoles={['hospital-admin', 'super-admin', 'doctor']}>
              <Suspense fallback={<LoadingSpinner />}>
                <SettingsPage />
              </Suspense>
            </RoleRoute>
          }
        />

        {/* Audit - Only for super admin and hospital admin */}
        <Route
          path="/audit"
          element={
            <RoleRoute allowedRoles={['super-admin', 'hospital-admin']}>
              <Suspense fallback={<LoadingSpinner />}>
                <AuditPage />
              </Suspense>
            </RoleRoute>
          }
        />

        {/* Default redirect - role-based */}
        <Route path="/" element={
          <RoleBasedRedirect />
        } />
        <Route path="*" element={
          <RoleBasedRedirect />
        } />
      </Route>
    </Routes >
  )
}
