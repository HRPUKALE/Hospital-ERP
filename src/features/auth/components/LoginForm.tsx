import { useState } from 'react'
import { ForgotPasswordDialog } from './ForgotPasswordDialog'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useAuthStore } from '@/store/authStore'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Loader2, Mail, Lock, Eye, EyeOff, ArrowRight, User, Heart } from 'lucide-react'
import toast from 'react-hot-toast'

const loginSchema = z.object({
  emailOrMobile: z.string().min(1, 'Email or mobile is required'),
  password: z.string().min(1, 'Password is required'),
  rememberMe: z.boolean().optional(),
})

type LoginFormData = z.infer<typeof loginSchema>

export function LoginForm() {
  const [isLoading, setIsLoading] = useState(false)
  const login = useAuthStore((state) => state.login)
  const navigate = useNavigate()
  const [userType, setUserType] = useState('staff')
  const [showPassword, setShowPassword] = useState(false)
  const [isForgotPasswordOpen, setIsForgotPasswordOpen] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      rememberMe: false,
    },
  })

  const onSubmit = async (data: LoginFormData) => {
    setIsLoading(true)
    try {
      // Check if user is trying to login as Super Admin
      const emailOrMobile = data.emailOrMobile.toLowerCase().trim()
      if (emailOrMobile.includes('super') || emailOrMobile.includes('superadmin')) {
        toast.error('Super Admin access is restricted. Please use the Super Admin login portal at /superadmin-login')
        setIsLoading(false)
        return
      }

      await login({
        emailOrMobile: data.emailOrMobile,
        password: data.password,
        rememberMe: data.rememberMe,
      }, false) // Normal login
      toast.success('Login successful')
      navigate('/dashboard')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Login failed')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex p-1 bg-slate-100 dark:bg-slate-800 rounded-full mb-6">
        <button
          type="button"
          onClick={() => setUserType('staff')}
          className={`flex-1 flex items-center justify-center gap-2 py-2 text-sm font-medium rounded-full transition-all ${userType === 'staff'
            ? 'bg-white dark:bg-slate-700 text-blue-600 shadow-sm'
            : 'text-muted-foreground hover:text-foreground'
            }`}
        >
          <User className="h-4 w-4" />
          Staff
        </button>
        <button
          type="button"
          onClick={() => setUserType('patient')}
          className={`flex-1 flex items-center justify-center gap-2 py-2 text-sm font-medium rounded-full transition-all ${userType === 'patient'
            ? 'bg-white dark:bg-slate-700 text-blue-600 shadow-sm'
            : 'text-muted-foreground hover:text-foreground'
            }`}
        >
          <Heart className="h-4 w-4" />
          Patient
        </button>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="emailOrMobile">Email or Mobile</Label>
          <div className="relative">
            <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              id="emailOrMobile"
              type="text"
              placeholder={userType === 'staff' ? "doctor@hospital.com" : "patient@example.com"}
              {...register('emailOrMobile')}
              className="pl-10"
              disabled={isLoading}
            />
          </div>
          {errors.emailOrMobile && (
            <p className="text-sm text-destructive">
              {errors.emailOrMobile.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <Label htmlFor="password">Password</Label>
            <button
              type="button"
              className="text-xs text-blue-600 hover:underline"
              onClick={() => setIsForgotPasswordOpen(true)}
            >
              Forgot Password?
            </button>
          </div>
          <div className="relative">
            <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              {...register('password')}
              className="pl-10 pr-10"
              disabled={isLoading}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-3 text-muted-foreground hover:text-foreground"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
          {errors.password && (
            <p className="text-sm text-destructive">
              {errors.password.message}
            </p>
          )}
        </div>

        <div className="flex items-center space-x-2">
          <input
            type="checkbox"
            id="rememberMe"
            {...register('rememberMe')}
            className="rounded border-gray-300"
          />
          <Label htmlFor="rememberMe" className="text-sm font-normal">
            Remember me
          </Label>
        </div>

        <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700" disabled={isLoading}>
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Signing in...
            </>
          ) : (
            <>
              Sign In <ArrowRight className="ml-2 h-4 w-4" />
            </>
          )}
        </Button>
      </form>

      <div className="mt-2 pt-2 border-t border-slate-200 dark:border-slate-800">
        <p className="text-xs font-medium text-center text-muted-foreground mb-2">Quick Login (Demo)</p>
        <div className="grid grid-cols-3 gap-2">
          <Button variant="outline" className="h-auto py-1 px-1 flex flex-col items-center gap-0.5 text-[10px]" onClick={() => login({ emailOrMobile: 'doctor1@hospital.com', password: 'password123' }).then(() => navigate('/dashboard'))}>
            <span className="font-semibold text-green-600">Doctor</span>
          </Button>
          <Button variant="outline" className="h-auto py-1 px-1 flex flex-col items-center gap-0.5 text-[10px]" onClick={() => login({ emailOrMobile: 'nurse1@hospital.com', password: 'password123' }).then(() => navigate('/dashboard'))}>
            <span className="font-semibold text-pink-500">Nurse</span>
          </Button>
          <Button variant="outline" className="h-auto py-1 px-1 flex flex-col items-center gap-0.5 text-[10px]" onClick={() => login({ emailOrMobile: 'chargenurse1@hospital.com', password: 'password123' }).then(() => navigate('/charge-nurse/dashboard'))}>
            <span className="font-semibold text-teal-600">Charge Nurse</span>
          </Button>
          <Button variant="outline" className="h-auto py-1 px-1 flex flex-col items-center gap-0.5 text-[10px]" onClick={() => login({ emailOrMobile: 'receptionist1@hospital.com', password: 'password123' }).then(() => navigate('/dashboard'))}>
            <span className="font-semibold text-orange-500">Receptionist</span>
          </Button>
          <Button variant="outline" className="h-auto py-1 px-1 flex flex-col items-center gap-0.5 text-[10px]" onClick={() => login({ emailOrMobile: 'pharmacist1@hospital.com', password: 'password123' }).then(() => navigate('/dashboard'))}>
            <span className="font-semibold text-yellow-500">Pharmacist</span>
          </Button>
          <Button variant="outline" className="h-auto py-1 px-1 flex flex-col items-center gap-0.5 text-[10px]" onClick={() => login({ emailOrMobile: 'labtech1@hospital.com', password: 'password123' }).then(() => navigate('/dashboard'))}>
            <span className="font-semibold text-cyan-500">Lab Tech</span>
          </Button>
          <Button variant="outline" className="h-auto py-1 px-1 flex flex-col items-center gap-0.5 text-[10px]" onClick={() => login({ emailOrMobile: 'patient1@example.com', password: 'password123' }).then(() => navigate('/dashboard'))}>
            <span className="font-semibold text-blue-500">Patient</span>
          </Button>
        </div>
      </div>


      <ForgotPasswordDialog
        isOpen={isForgotPasswordOpen}
        onClose={() => setIsForgotPasswordOpen(false)}
      />
    </div >
  )
}

