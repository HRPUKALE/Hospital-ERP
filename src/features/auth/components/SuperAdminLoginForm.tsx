import { useState, useEffect, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useAuthStore } from '@/store/authStore'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Loader2, Shield, Mail, Clock, RefreshCw } from 'lucide-react'
import toast from 'react-hot-toast'
import { otpService } from '../services/otpService'

const emailSchema = z.object({
  emailOrMobile: z.string().min(1, 'Email is required').email('Please enter a valid email address'),
})

const otpSchema = z.object({
  otp: z.string().length(6, 'OTP must be 6 digits'),
})

type EmailFormData = z.infer<typeof emailSchema>
type OtpFormData = z.infer<typeof otpSchema>

export function SuperAdminLoginForm() {
  const [step, setStep] = useState<'email' | 'otp'>('email')
  const [isLoading, setIsLoading] = useState(false)
  const [isSendingOTP, setIsSendingOTP] = useState(false)
  const [emailOrMobile, setEmailOrMobile] = useState('')
  const [otpSent, setOtpSent] = useState(false)
  const [timeRemaining, setTimeRemaining] = useState(0)
  const [canResend, setCanResend] = useState(false)
  const [otpInputs, setOtpInputs] = useState(['', '', '', '', '', ''])
  const [demoOtp, setDemoOtp] = useState<string | null>(null)
  const login = useAuthStore((state) => state.login)
  const navigate = useNavigate()
  const otpInputRefs = useRef<(HTMLInputElement | null)[]>([])

  const {
    register: registerEmail,
    handleSubmit: handleEmailSubmit,
    formState: { errors: emailErrors },
    setValue: setEmailValue,
  } = useForm<EmailFormData>({
    resolver: zodResolver(emailSchema),
  })

  const {
    register: registerOtp,
    handleSubmit: handleOtpSubmit,
    formState: { errors: otpErrors },
    setValue: setOtpValue,
  } = useForm<OtpFormData>({
    resolver: zodResolver(otpSchema),
  })

  // Timer for OTP expiry
  useEffect(() => {
    if (timeRemaining > 0) {
      const timer = setTimeout(() => {
        setTimeRemaining(timeRemaining - 1)
      }, 1000)
      return () => clearTimeout(timer)
    } else if (timeRemaining === 0 && otpSent) {
      setCanResend(true)
    }
  }, [timeRemaining, otpSent])

  // Auto-focus first OTP input
  useEffect(() => {
    if (step === 'otp' && otpInputRefs.current[0]) {
      otpInputRefs.current[0]?.focus()
    }
  }, [step])

  const onEmailSubmit = async (data: EmailFormData) => {
    setIsSendingOTP(true)
    try {
      const email = data.emailOrMobile.toLowerCase().trim()

      // Validate Super Admin email
      if (!email.includes('super') && !email.includes('superadmin')) {
        toast.error('This portal is restricted to Super Administrators only')
        setIsSendingOTP(false)
        return
      }

      const result = await otpService.sendOTP(email)

      if (result.success) {
        setEmailOrMobile(email)
        setOtpSent(true)
        setTimeRemaining(300) // 5 minutes in seconds
        setCanResend(false)
        setStep('otp')
        setDemoOtp(result.otp || null)
        toast.success(result.message)
      } else {
        toast.error(result.message)
      }
    } catch (error) {
      toast.error('Failed to send OTP. Please try again.')
    } finally {
      setIsSendingOTP(false)
    }
  }

  const handleOtpChange = (index: number, value: string) => {
    // Only allow digits
    const digit = value.replace(/\D/g, '').slice(0, 1)
    const newOtpInputs = [...otpInputs]
    newOtpInputs[index] = digit
    setOtpInputs(newOtpInputs)

    // Auto-focus next input
    if (digit && index < 5) {
      otpInputRefs.current[index + 1]?.focus()
    }

    // Update form value
    const otpValue = newOtpInputs.join('')
    setOtpValue('otp', otpValue)
  }

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    // Handle backspace
    if (e.key === 'Backspace' && !otpInputs[index] && index > 0) {
      otpInputRefs.current[index - 1]?.focus()
    }
    // Handle paste
    if (e.key === 'v' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault()
      navigator.clipboard.readText().then((text) => {
        const digits = text.replace(/\D/g, '').slice(0, 6).split('')
        const newOtpInputs = [...otpInputs]
        digits.forEach((digit, i) => {
          if (i < 6) {
            newOtpInputs[i] = digit
          }
        })
        setOtpInputs(newOtpInputs)
        setOtpValue('otp', newOtpInputs.join(''))
        if (digits.length === 6) {
          otpInputRefs.current[5]?.focus()
        } else if (digits.length > 0) {
          otpInputRefs.current[digits.length]?.focus()
        }
      })
    }
  }

  const onOtpSubmit = async (data: OtpFormData) => {
    setIsLoading(true)
    try {
      // Get OTP from form data (which is synced with otpInputs via hidden input)
      const otpValue = data.otp.trim()

      // Validate OTP length
      if (otpValue.length !== 6) {
        toast.error('Please enter a complete 6-digit OTP')
        setIsLoading(false)
        return
      }

      // Ensure email is normalized (lowercase and trimmed)
      const normalizedEmail = emailOrMobile.toLowerCase().trim()

      const result = await otpService.verifyOTP(normalizedEmail, otpValue)

      if (result.success) {
        // OTP verified, proceed with login
        await login({
          emailOrMobile: emailOrMobile,
          password: 'otp-verified', // Special password for OTP login
          rememberMe: false,
        }, true) // Pass true to indicate super-admin login

        // Verify the logged-in user is actually a super-admin
        const user = useAuthStore.getState().user
        if (user?.role !== 'super-admin') {
          useAuthStore.getState().logout()
          toast.error('Access denied. Super Admin credentials required.')
          setIsLoading(false)
          return
        }

        toast.success('Super Admin login successful')
        navigate('/dashboard')
      } else {
        toast.error(result.message)
        // Clear OTP inputs on error
        setOtpInputs(['', '', '', '', '', ''])
        setOtpValue('otp', '')
        otpInputRefs.current[0]?.focus()
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'OTP verification failed')
    } finally {
      setIsLoading(false)
    }
  }

  const handleResendOTP = async () => {
    setIsSendingOTP(true)
    try {
      const result = await otpService.resendOTP(emailOrMobile)
      if (result.success) {
        setTimeRemaining(300)
        setCanResend(false)
        setOtpInputs(['', '', '', '', '', ''])
        setOtpValue('otp', '')
        setDemoOtp(result.otp || null)
        toast.success('New OTP sent successfully')
        otpInputRefs.current[0]?.focus()
      } else {
        toast.error(result.message)
      }
    } catch (error) {
      toast.error('Failed to resend OTP. Please try again.')
    } finally {
      setIsSendingOTP(false)
    }
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  if (step === 'email') {
    return (
      <form onSubmit={handleEmailSubmit(onEmailSubmit)} className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="emailOrMobile">
            Super Admin Email
          </Label>
          <div className="relative">
            <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              id="emailOrMobile"
              type="email"
              placeholder="superadmin1@hospitalerp.com"
              {...registerEmail('emailOrMobile')}
              disabled={isSendingOTP}
              className="pl-10"
              onChange={(e) => {
                setEmailValue('emailOrMobile', e.target.value)
              }}
            />
          </div>
          {emailErrors.emailOrMobile && (
            <p className="text-sm text-destructive">{emailErrors.emailOrMobile.message}</p>
          )}
        </div>

        <Button
          type="submit"
          className="w-full bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 text-white font-semibold py-6 text-base shadow-lg"
          disabled={isSendingOTP}
        >
          {isSendingOTP ? (
            <>
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              Sending OTP...
            </>
          ) : (
            <>
              <Shield className="mr-2 h-5 w-5" />
              Send OTP
            </>
          )}
        </Button>

        <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
          <div className="text-center text-xs text-muted-foreground space-y-1">
            <p className="font-semibold">Demo Email:</p>
            <p className="text-slate-600 dark:text-slate-400">
              <strong>superadmin1@hospitalerp.com</strong>
            </p>
          </div>
        </div>
      </form>
    )
  }

  return (
    <div className="space-y-5">
      {/* Email Display */}
      <div className="bg-slate-50 dark:bg-slate-800/50 rounded-lg p-4 border border-slate-200 dark:border-slate-700">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Mail className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm font-medium">{emailOrMobile}</span>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => {
              setStep('email')
              setOtpSent(false)
              setTimeRemaining(0)
              setOtpInputs(['', '', '', '', '', ''])
            }}
            className="text-xs text-muted-foreground hover:text-foreground"
          >
            Change
          </Button>
        </div>
      </div>

      {/* OTP Input */}
      <form onSubmit={handleOtpSubmit(onOtpSubmit)} className="space-y-5">
        <div className="space-y-3">
          <Label className="text-center block">
            Enter 6-Digit OTP
          </Label>
          <div className="flex justify-center gap-2">
            {otpInputs.map((value, index) => (
              <Input
                key={index}
                ref={(el) => (otpInputRefs.current[index] = el)}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={value}
                onChange={(e) => handleOtpChange(index, e.target.value)}
                onKeyDown={(e) => handleOtpKeyDown(index, e)}
                disabled={isLoading}
                className="w-12 h-14 text-center text-2xl font-bold focus-visible:ring-red-600"
              />
            ))}
          </div>
          {otpErrors.otp && (
            <p className="text-sm text-destructive text-center">{otpErrors.otp.message}</p>
          )}
          <input
            type="hidden"
            {...registerOtp('otp')}
            value={otpInputs.join('')}
          />
        </div>

        {/* Timer and Resend */}
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Clock className="h-4 w-4" />
            <span>
              {timeRemaining > 0 ? (
                <>Expires in: <strong className="text-red-600">{formatTime(timeRemaining)}</strong></>
              ) : (
                <span className="text-destructive">OTP Expired</span>
              )}
            </span>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleResendOTP}
            disabled={!canResend || isSendingOTP}
            className="text-xs text-red-600 hover:text-red-700 hover:bg-red-50 disabled:text-muted-foreground disabled:bg-transparent"
          >
            {isSendingOTP ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : (
              <>
                <RefreshCw className="h-3 w-3 mr-1" />
                Resend OTP
              </>
            )}
          </Button>
        </div>

        <Button
          type="submit"
          className="w-full bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 text-white font-semibold py-6 text-base shadow-lg"
          disabled={isLoading || otpInputs.join('').length !== 6}
        >
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              Verifying...
            </>
          ) : (
            <>
              <Shield className="mr-2 h-5 w-5" />
              Verify OTP
            </>
          )}
        </Button>

        {/* Demo OTP Display */}
        {demoOtp && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-3 dark:bg-red-900/10 dark:border-red-800">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-red-600" />
                <span className="text-xs text-red-700 dark:text-red-300">Demo OTP (Dev Only):</span>
              </div>
              <code className="text-lg font-mono font-bold text-red-600 tracking-widest dark:text-red-400">
                {demoOtp}
              </code>
            </div>
          </div>
        )}
      </form>
    </div>
  )
}
