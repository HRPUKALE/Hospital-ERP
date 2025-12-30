import { usePermissions } from '@/hooks/usePermissions'
import { useUIStore } from '@/store/uiStore'
import { useNavigate, useLocation } from 'react-router-dom'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import {
  LayoutDashboard,
  Users,
  Calendar,
  FileText,
  Pill,
  Package,
  Bed,
  UserCog,
  BarChart3,
  Settings,
  Shield,
  Stethoscope,
  ClipboardList,
  ClipboardCheck,
  ShoppingCart,
  FlaskConical,
  Activity,
  X,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'

interface NavItem {
  label: string
  icon: React.ComponentType<{ className?: string }>
  path: string
  roles: string[]
}

const navItems: NavItem[] = [
  { label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard', roles: ['all'] },
  { label: 'My Portal', icon: Users, path: '/patient-portal', roles: ['patient'] },
  { label: 'Patients', icon: Users, path: '/patients', roles: ['doctor', 'receptionist', 'pharmacist', 'lab-technician', 'hospital-admin'] },
  { label: 'Appointments', icon: Calendar, path: '/appointments', roles: ['doctor', 'receptionist', 'hospital-admin'] },
  { label: 'Consultation', icon: Stethoscope, path: '/consultation', roles: ['doctor'] },
  { label: 'EMR', icon: FileText, path: '/emr', roles: ['doctor', 'nurse'] },
  { label: 'Billing', icon: ShoppingCart, path: '/billing', roles: ['receptionist', 'hospital-admin'] },
  { label: 'Pharmacy', icon: Pill, path: '/pharmacy', roles: ['pharmacist'] },
  { label: 'Lab', icon: FlaskConical, path: '/lab', roles: ['lab-technician'] },
  { label: 'Inventory', icon: Package, path: '/inventory', roles: ['pharmacist', 'hospital-admin'] },
  { label: 'Wards', icon: Bed, path: '/wards', roles: ['hospital-admin'] },
  { label: 'Ward Bed Map', icon: Bed, path: '/charge-nurse/ward-map', roles: ['charge-nurse'] },
  { label: 'My Assigned Beds', icon: Bed, path: '/nurse/ward-map', roles: ['nurse'] },
  { label: 'Patient Assignments', icon: Users, path: '/charge-nurse/patient-assignments', roles: ['charge-nurse'] },
  { label: 'EWS Monitoring', icon: Activity, path: '/charge-nurse/ews-monitoring', roles: ['charge-nurse'] },
  { label: 'Incident Reports', icon: Shield, path: '/charge-nurse/incidents', roles: ['charge-nurse'] },


  { label: 'My Patients', icon: Users, path: '/nurse/patients', roles: ['nurse'] },
  { label: 'Handover', icon: ClipboardCheck, path: '/nurse/handover', roles: ['nurse'] },
  { label: 'Nurse Tasks', icon: ClipboardList, path: '/nurse/tasks', roles: ['nurse'] },
  { label: 'Staff', icon: UserCog, path: '/staff', roles: ['hospital-admin', 'super-admin'] },
  { label: 'Reports', icon: BarChart3, path: '/reports', roles: ['hospital-admin', 'super-admin'] },
  { label: 'Settings', icon: Settings, path: '/settings', roles: ['hospital-admin', 'super-admin', 'doctor'] },
  { label: 'Audit Logs', icon: Shield, path: '/audit', roles: ['super-admin', 'hospital-admin'] },
]

export function Sidebar() {
  const { role } = usePermissions()
  const sidebarOpen = useUIStore((state) => state.sidebarOpen)
  const toggleSidebar = useUIStore((state) => state.toggleSidebar)
  const navigate = useNavigate()
  const location = useLocation()
  const isMobile = useMediaQuery('(max-width: 768px)')

  const filteredNavItems = navItems.filter(
    (item) => item.roles.includes('all') || item.roles.includes(role || '')
  )

  const handleNavClick = (path: string) => {
    navigate(path)
    if (isMobile) {
      toggleSidebar()
    }
  }

  return (
    <aside
      className={cn(
        'fixed left-0 top-16 h-[calc(100vh-4rem)] border-r bg-background transition-all duration-300 z-40',
        isMobile
          ? sidebarOpen
            ? 'w-64 translate-x-0'
            : '-translate-x-full w-64'
          : sidebarOpen
            ? 'w-64'
            : 'w-16'
      )}
    >
      {isMobile && sidebarOpen && (
        <div className="flex items-center justify-between p-4 border-b">
          <span className="font-semibold">Menu</span>
          <Button variant="ghost" size="icon" onClick={toggleSidebar}>
            <X className="h-4 w-4" />
          </Button>
        </div>
      )}
      <nav className="p-2 sm:p-4 space-y-1 sm:space-y-2 overflow-y-auto h-full">
        {filteredNavItems.map((item) => {
          const NavIcon = item.icon
          const isActive = location.pathname.startsWith(item.path)
          return (
            <button
              key={item.path}
              onClick={() => handleNavClick(item.path)}
              className={cn(
                'w-full flex items-center gap-2 sm:gap-3 px-2 sm:px-3 py-2 rounded-lg transition-colors text-sm sm:text-base',
                isActive
                  ? 'bg-primary text-primary-foreground'
                  : 'hover:bg-accent hover:text-accent-foreground',
                !sidebarOpen && !isMobile && 'justify-center'
              )}
              title={!sidebarOpen && !isMobile ? item.label : undefined}
            >
              <NavIcon className="h-4 w-4 sm:h-5 sm:w-5 flex-shrink-0" />
              {(sidebarOpen || isMobile) && (
                <span className="text-sm font-medium truncate">{item.label}</span>
              )}
            </button>
          )
        })}
      </nav>
    </aside>
  )
}
