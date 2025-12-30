import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from 'react-hot-toast'
import { Loader2, ArrowRight, Mail, KeyRound } from 'lucide-react'

export function HospitalAdminLoginForm() {
    const navigate = useNavigate()
    const login = useAuthStore((state) => state.login)
    const [isLoading, setIsLoading] = useState(false)
    const [step, setStep] = useState<'email' | 'otp'>('email')

    const [formData, setFormData] = useState({
        email: '',
        otp: ''
    })

    const handleSendOTP = async (e: React.FormEvent) => {
        e.preventDefault()
        setIsLoading(true)

        // Simulate API call to send OTP to email
        await new Promise(resolve => setTimeout(resolve, 1500))

        if (!formData.email.includes('@')) {
            toast.error('Please enter a valid email address')
            setIsLoading(false)
            return
        }

        toast.success(`OTP sent to ${formData.email}`)

        // Mock OTP for demo
        console.log('Mock OTP: 123456')
        toast('Your OTP is: 123456', { icon: '🔑', duration: 5000 })

        setStep('otp')
        setIsLoading(false)
    }

    const handleVerifyOTP = async (e: React.FormEvent) => {
        e.preventDefault()
        setIsLoading(true)

        // Simulate verification
        await new Promise(resolve => setTimeout(resolve, 1000))

        if (formData.otp === '123456') {
            try {
                await login({
                    emailOrMobile: formData.email,
                    password: 'otp-verified', // Mock password for backend compat
                    otp: formData.otp,
                    rememberMe: true
                })
                toast.success('Secure Login Successful')
                navigate('/dashboard')
            } catch (error) {
                toast.error(error instanceof Error ? error.message : 'Login failed')
            }
        } else {
            toast.error('Invalid OTP')
        }
        setIsLoading(false)
    }

    return (
        <div className="space-y-6">
            {step === 'email' ? (
                <form onSubmit={handleSendOTP} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="email">Registered Email Address</Label>
                        <div className="relative">
                            <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                            <Input
                                id="email"
                                type="email"
                                placeholder="admin@hospital.com"
                                className="pl-10"
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                autoFocus
                                required
                            />
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Enter the email address linked to your Hospital Administrator account.
                        </p>
                    </div>

                    <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700" disabled={isLoading}>
                        {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                        Send OTP
                    </Button>
                </form>
            ) : (
                <form onSubmit={handleVerifyOTP} className="space-y-4">
                    <div className="space-y-2">
                        <div className="flex justify-between items-center">
                            <Label htmlFor="otp">Enter OTP</Label>
                            <button
                                type="button"
                                onClick={() => setStep('email')}
                                className="text-xs text-blue-600 hover:underline"
                            >
                                Change Email
                            </button>
                        </div>
                        <div className="relative">
                            <KeyRound className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                            <Input
                                id="otp"
                                type="text"
                                placeholder="123456"
                                className="pl-10 tracking-widest font-mono text-lg"
                                maxLength={6}
                                value={formData.otp}
                                onChange={(e) => setFormData({ ...formData, otp: e.target.value })}
                                autoFocus
                                required
                            />
                        </div>
                        <p className="text-xs text-muted-foreground">
                            We've sent a 6-digit code to <strong>{formData.email}</strong>
                        </p>
                    </div>

                    <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700" disabled={isLoading}>
                        {isLoading ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Verifying...
                            </>
                        ) : (
                            <>
                                Verify & Login <ArrowRight className="ml-2 h-4 w-4" />
                            </>
                        )}
                    </Button>

                    <p className="text-center text-xs text-muted-foreground mt-4">
                        Didn't receive code? <button type="button" onClick={handleSendOTP} className="text-blue-600 hover:underline">Resend</button>
                    </p>
                </form>
            )}
        </div>
    )
}
