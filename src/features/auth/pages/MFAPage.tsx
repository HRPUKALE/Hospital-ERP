import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { authService } from '../services/authService'
import toast from 'react-hot-toast'

export function MFAPage() {
  const [code, setCode] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const navigate = useNavigate()

  const handleVerify = async () => {
    if (code.length !== 6) {
      toast.error('Please enter a 6-digit code')
      return
    }

    setIsLoading(true)
    try {
      const isValid = await authService.verifyMFA(code)
      if (isValid) {
        toast.success('MFA verified successfully')
        navigate('/dashboard')
      } else {
        toast.error('Invalid MFA code')
      }
    } catch (error) {
      toast.error('MFA verification failed')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Two-Factor Authentication</CardTitle>
        <CardDescription>
          Enter the 6-digit code from your authenticator app
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="mfa-code">Verification Code</Label>
          <Input
            id="mfa-code"
            type="text"
            maxLength={6}
            placeholder="000000"
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
            disabled={isLoading}
            className="text-center text-2xl tracking-widest"
          />
        </div>
        <Button onClick={handleVerify} className="w-full" disabled={isLoading}>
          {isLoading ? 'Verifying...' : 'Verify'}
        </Button>
        <p className="text-center text-sm text-muted-foreground">
          Demo: Enter any 6-digit number
        </p>
      </CardContent>
    </Card>
  )
}

