import { useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Mail, Shield, Lock, ArrowRight, CheckCircle2, Loader2, ArrowLeft } from 'lucide-react'
import toast from 'react-hot-toast'

interface ForgotPasswordDialogProps {
    isOpen: boolean
    onClose: () => void
}

export function ForgotPasswordDialog({ isOpen, onClose }: ForgotPasswordDialogProps) {
    const [step, setStep] = useState<'email' | 'otp' | 'reset'>('email')
    const [isLoading, setIsLoading] = useState(false)
    const [email, setEmail] = useState('')
    const [otp, setOtp] = useState('')
    const [newPassword, setNewPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [demoOtp, setDemoOtp] = useState<string | null>(null)

    // Reset state when dialog closes
    const handleClose = () => {
        setStep('email')
        setEmail('')
        setOtp('')
        setNewPassword('')
        setConfirmPassword('')
        setDemoOtp(null)
        onClose()
    }

    const handleSendOtp = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!email) {
            toast.error('Please enter your email address')
            return
        }

        setIsLoading(true)
        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        if (!emailRegex.test(email)) {
            toast.error('Please enter a valid email address')
            setIsLoading(false)
            return
        }

        try {
            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 1500))

            // Generate demo OTP
            const generatedOtp = Math.floor(100000 + Math.random() * 900000).toString()
            setDemoOtp(generatedOtp)

            toast.success('OTP sent to your email')
            setStep('otp')
        } catch (error) {
            toast.error('Failed to send OTP')
        } finally {
            setIsLoading(false)
        }
    }

    const handleVerifyOtp = async (e: React.FormEvent) => {
        e.preventDefault()
        if (otp.length !== 6) {
            toast.error('Please enter a valid 6-digit OTP')
            return
        }

        setIsLoading(true)
        try {
            // Simulate verification
            await new Promise(resolve => setTimeout(resolve, 1000))

            if (otp !== demoOtp) {
                toast.error('Invalid OTP. Please check the code.')
                setIsLoading(false)
                return
            }

            toast.success('OTP verified successfully')
            setStep('reset')
        } catch (error) {
            toast.error('Verification failed')
        } finally {
            setIsLoading(false)
        }
    }

    const handleResetPassword = async (e: React.FormEvent) => {
        e.preventDefault()
        if (newPassword.length < 6) {
            toast.error('Password must be at least 6 characters')
            return
        }
        if (newPassword !== confirmPassword) {
            toast.error('Passwords do not match')
            return
        }

        setIsLoading(true)
        try {
            // Simulate password reset
            await new Promise(resolve => setTimeout(resolve, 1500))
            toast.success('Password reset successfully! Please login.')
            handleClose()
        } catch (error) {
            toast.error('Failed to reset password')
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <Dialog open={isOpen} onOpenChange={handleClose}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle className="text-center text-xl">
                        {step === 'email' && 'Forgot Password?'}
                        {step === 'otp' && 'Verify Identity'}
                        {step === 'reset' && 'Reset Password'}
                    </DialogTitle>
                    <DialogDescription className="text-center">
                        {step === 'email' && 'Enter your email address to receive a verification code.'}
                        {step === 'otp' && `Enter the 6-digit code sent to ${email}`}
                        {step === 'reset' && 'Create a new password for your account.'}
                    </DialogDescription>
                </DialogHeader>

                <div className="mt-4">
                    {step === 'email' && (
                        <form onSubmit={handleSendOtp} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="email">Email Address</Label>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                                    <Input
                                        id="email"
                                        type="email"
                                        placeholder="doctor@hospital.com"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className="pl-10"
                                        autoFocus
                                    />
                                </div>
                            </div>
                            <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700" disabled={isLoading}>
                                {isLoading ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        Sending OTP...
                                    </>
                                ) : (
                                    <>
                                        Send OTP <ArrowRight className="ml-2 h-4 w-4" />
                                    </>
                                )}
                            </Button>
                        </form>
                    )}

                    {step === 'otp' && (
                        <form onSubmit={handleVerifyOtp} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="otp">Verification Code</Label>
                                <div className="relative">
                                    <Shield className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                                    <Input
                                        id="otp"
                                        type="text"
                                        placeholder="123456"
                                        value={otp}
                                        onChange={(e) => {
                                            const val = e.target.value.replace(/\D/g, '').slice(0, 6)
                                            setOtp(val)
                                        }}
                                        className="pl-10 text-center tracking-[0.5em] font-mono text-lg"
                                        maxLength={6}
                                        autoFocus
                                    />
                                </div>
                            </div>

                            {demoOtp && (
                                <div className="text-xs text-center p-2 bg-slate-100 dark:bg-slate-800 rounded text-muted-foreground">
                                    <span className="font-semibold">Demo Code:</span> {demoOtp}
                                </div>
                            )}

                            <div className="flex gap-2">
                                <Button type="button" variant="outline" className="flex-1" onClick={() => setStep('email')}>
                                    <ArrowLeft className="mr-2 h-4 w-4" /> Back
                                </Button>
                                <Button type="submit" className="flex-[2] bg-blue-600 hover:bg-blue-700" disabled={isLoading}>
                                    {isLoading ? (
                                        <>
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                            Verifying...
                                        </>
                                    ) : (
                                        <>
                                            Verify OTP <CheckCircle2 className="ml-2 h-4 w-4" />
                                        </>
                                    )}
                                </Button>
                            </div>
                        </form>
                    )}

                    {step === 'reset' && (
                        <form onSubmit={handleResetPassword} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="newPassword">New Password</Label>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                                    <Input
                                        id="newPassword"
                                        type="password"
                                        placeholder="••••••••"
                                        value={newPassword}
                                        onChange={(e) => setNewPassword(e.target.value)}
                                        className="pl-10"
                                        autoFocus
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="confirmPassword">Confirm Password</Label>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                                    <Input
                                        id="confirmPassword"
                                        type="password"
                                        placeholder="••••••••"
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        className="pl-10"
                                    />
                                </div>
                            </div>
                            <Button type="submit" className="w-full bg-green-600 hover:bg-green-700" disabled={isLoading}>
                                {isLoading ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        Resetting...
                                    </>
                                ) : (
                                    <>
                                        Reset Password <CheckCircle2 className="ml-2 h-4 w-4" />
                                    </>
                                )}
                            </Button>
                        </form>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    )
}
