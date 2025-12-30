import { useState } from 'react'
import { useEmergencyMode } from '@/hooks/useEmergencyMode'
import { useAuthStore } from '@/store/authStore'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { CriticalAlert } from './CriticalAlert'
import { AlertTriangle, Shield } from 'lucide-react'
import toast from 'react-hot-toast'

export function EmergencyOverridePanel() {
  const { isEmergencyMode, activateEmergency, deactivateEmergency, emergencyReason } = useEmergencyMode()
  const user = useAuthStore((state) => state.user)
  const [patientId, setPatientId] = useState('')
  const [reason, setReason] = useState('')
  const [showForm, setShowForm] = useState(false)

  const handleActivate = () => {
    if (!patientId || !reason) {
      toast.error('Please provide patient ID and reason')
      return
    }
    if (!user) {
      toast.error('User not authenticated')
      return
    }
    activateEmergency(patientId, reason)
    toast.success('Emergency mode activated')
    setShowForm(false)
  }

  const handleDeactivate = () => {
    deactivateEmergency()
    toast.success('Emergency mode deactivated')
  }

  if (isEmergencyMode) {
    return (
      <Card className="border-medical-critical bg-red-50 dark:bg-red-950">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-red-900 dark:text-red-100">
            <AlertTriangle className="h-5 w-5" />
            EMERGENCY MODE ACTIVE
          </CardTitle>
          <CardDescription className="text-red-800 dark:text-red-200">
            All actions are being logged with emergency override flag
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <p className="text-sm font-medium">Reason: {emergencyReason}</p>
            <p className="text-xs text-muted-foreground mt-1">
              Emergency mode will auto-disable after 4 hours
            </p>
          </div>
          <Button
            variant="destructive"
            onClick={handleDeactivate}
            className="w-full"
          >
            <Shield className="mr-2 h-4 w-4" />
            Disable Emergency Mode
          </Button>
        </CardContent>
      </Card>
    )
  }

  if (showForm) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Activate Emergency Mode</CardTitle>
          <CardDescription>
            Break-glass access for emergency situations
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <CriticalAlert
            title="Warning"
            message="Emergency mode grants temporary elevated permissions. All actions will be logged and reviewed."
            type="warning"
          />
          <div className="space-y-2">
            <Label htmlFor="patient-id">Patient ID</Label>
            <Input
              id="patient-id"
              placeholder="Enter patient ID"
              value={patientId}
              onChange={(e) => setPatientId(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="reason">Reason for Emergency Access</Label>
            <Textarea
              id="reason"
              placeholder="e.g., Code Blue - Cardiac Arrest"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={3}
            />
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setShowForm(false)} className="flex-1">
              Cancel
            </Button>
            <Button onClick={handleActivate} className="flex-1 bg-medical-critical">
              Activate Emergency Mode
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shield className="h-5 w-5" />
          Emergency Override
        </CardTitle>
        <CardDescription>
          Break-glass access for critical situations
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Button
          variant="destructive"
          onClick={() => setShowForm(true)}
          className="w-full"
        >
          <AlertTriangle className="mr-2 h-4 w-4" />
          Activate Emergency Mode
        </Button>
      </CardContent>
    </Card>
  )
}

