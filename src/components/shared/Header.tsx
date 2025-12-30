import { useAuthStore } from '@/store/authStore'
import { useUIStore } from '@/store/uiStore'
import { useTheme } from '@/app/providers/ThemeProvider'
import { useEmergencyMode } from '@/hooks/useEmergencyMode'
import { useNavigate } from 'react-router-dom'
import { Moon, Sun, Menu, Bell, User, LogOut, AlertTriangle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Badge } from '@/components/ui/badge'

export function Header() {
  const user = useAuthStore((state) => state.user)
  const logout = useAuthStore((state) => state.logout)
  const { theme, toggleTheme } = useTheme()
  const toggleSidebar = useUIStore((state) => state.toggleSidebar)
  const { isEmergencyMode } = useEmergencyMode()
  const navigate = useNavigate()

  if (!user) return null

  const handleLogout = () => {
    const userRole = user?.role
    // Store role before logout for redirect purposes
    if (userRole) {
      localStorage.setItem('last_user_role', userRole)
    }
    logout()
    // Redirect based on user role
    if (userRole === 'super-admin') {
      navigate('/superadmin-login', { replace: true })
    } else if (userRole === 'hospital-admin') {
      // Redirect hospital admins to their specific login portal
      navigate('/hospital-login', { replace: true })
    } else {
      navigate('/login', { replace: true })
    }
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex h-14 sm:h-16 items-center justify-between px-3 sm:px-4 md:px-6 gap-2">
        <div className="flex items-center gap-2 sm:gap-4 min-w-0 flex-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleSidebar}
            className="md:hidden flex-shrink-0"
          >
            <Menu className="h-4 w-4 sm:h-5 sm:w-5" />
          </Button>
          <h1 className="text-base sm:text-lg md:text-xl font-bold truncate">Hospital ERP</h1>
          {isEmergencyMode && (
            <Badge variant="destructive" className="animate-pulse text-xs sm:text-sm flex-shrink-0">
              <AlertTriangle className="mr-1 h-3 w-3" />
              <span className="hidden sm:inline">EMERGENCY MODE</span>
              <span className="sm:hidden">EMERG</span>
            </Badge>
          )}
        </div>

        <div className="flex items-center gap-1 sm:gap-2 md:gap-4 flex-shrink-0">
          <Button variant="ghost" size="icon" onClick={toggleTheme} className="h-9 w-9 sm:h-10 sm:w-10">
            {theme === 'light' ? (
              <Moon className="h-4 w-4 sm:h-5 sm:w-5" />
            ) : (
              <Sun className="h-4 w-4 sm:h-5 sm:w-5" />
            )}
          </Button>

          <Button variant="ghost" size="icon" className="relative h-9 w-9 sm:h-10 sm:w-10">
            <Bell className="h-4 w-4 sm:h-5 sm:w-5" />
            <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-red-500" />
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="flex items-center gap-1 sm:gap-2 h-9 sm:h-10 px-2 sm:px-3">
                <User className="h-4 w-4 flex-shrink-0" />
                <span className="hidden lg:inline truncate max-w-[120px]">{user.name}</span>
                <span className="hidden xl:inline text-muted-foreground text-xs">
                  ({user.role === 'charge-nurse' ? 'Nurse Incharge' : user.role})
                </span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem onClick={() => navigate('/profile')}>
                <User className="mr-2 h-4 w-4" />
                Profile
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleLogout}>
                <LogOut className="mr-2 h-4 w-4" />
                Logout
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  )
}

