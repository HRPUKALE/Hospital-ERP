import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useAuthStore } from '@/store/authStore'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { Building2, User, Stethoscope, Heart, ClipboardList, Pill, FlaskConical, Users } from 'lucide-react'

const quickLoginUsers = [
  { role: 'hospital-admin', email: 'admin1@hospital.com', label: 'Hospital Admin', icon: Building2, color: 'bg-blue-500 hover:bg-blue-600' },
  // Super Admin removed - must use /superadmin-login portal
  { role: 'doctor', email: 'doctor1@hospital.com', label: 'Doctor', icon: Stethoscope, color: 'bg-green-500 hover:bg-green-600' },
  { role: 'nurse', email: 'nurse1@hospital.com', label: 'Nurse', icon: Heart, color: 'bg-pink-500 hover:bg-pink-600' },
  { role: 'receptionist', email: 'receptionist1@hospital.com', label: 'Receptionist', icon: ClipboardList, color: 'bg-orange-500 hover:bg-orange-600' },
  { role: 'pharmacist', email: 'pharmacist1@hospital.com', label: 'Pharmacist', icon: Pill, color: 'bg-yellow-500 hover:bg-yellow-600' },
  { role: 'lab-technician', email: 'labtech1@hospital.com', label: 'Lab Technician', icon: FlaskConical, color: 'bg-cyan-500 hover:bg-cyan-600' },
  { role: 'patient', email: 'patient1@example.com', label: 'Patient', icon: Users, color: 'bg-gray-500 hover:bg-gray-600' },
]

export function QuickLoginButtons() {
  const login = useAuthStore((state) => state.login)
  const navigate = useNavigate()

  const handleQuickLogin = async (email: string, role: string) => {
    try {
      await login({
        emailOrMobile: email,
        password: 'password123',
        rememberMe: false,
      })
      toast.success(`Logged in as ${role}`)
      navigate('/dashboard')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Login failed')
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Quick Login (Demo)</CardTitle>
        <CardDescription>Click to login with pre-configured accounts</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {quickLoginUsers.map((user) => {
            const Icon = user.icon
            return (
              <Button
                key={user.role}
                variant="outline"
                className={`${user.color} text-white border-0`}
                onClick={() => handleQuickLogin(user.email, user.label)}
              >
                <Icon className="mr-2 h-4 w-4" />
                {user.label}
              </Button>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}

