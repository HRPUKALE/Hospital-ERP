import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Globe, Shield, Database } from 'lucide-react'
import toast from 'react-hot-toast'

export function PlatformSettings() {
  const [platformConfig, setPlatformConfig] = useState({
    platformName: 'Hospital ERP Platform',
    supportEmail: 'support@hospitalerp.com',
    maxHospitals: '100',
    defaultLanguage: 'en',
  })

  const [securitySettings, setSecuritySettings] = useState({
    sessionTimeout: '30',
    passwordPolicy: 'strong',
    mfaRequired: 'optional',
  })

  const [retentionSettings, setRetentionSettings] = useState({
    auditRetention: '365',
    patientDataRetention: '10',
  })

  const handlePlatformSave = () => {
    // Validate
    if (!platformConfig.platformName.trim()) {
      toast.error('Platform name is required')
      return
    }
    if (!platformConfig.supportEmail.includes('@')) {
      toast.error('Valid support email is required')
      return
    }
    if (parseInt(platformConfig.maxHospitals) < 1) {
      toast.error('Maximum hospitals must be at least 1')
      return
    }
    toast.success('Platform settings saved successfully')
  }

  const handleSecuritySave = () => {
    if (parseInt(securitySettings.sessionTimeout) < 5) {
      toast.error('Session timeout must be at least 5 minutes')
      return
    }
    toast.success('Security settings saved successfully')
  }

  const handleRetentionSave = () => {
    if (parseInt(retentionSettings.auditRetention) < 30) {
      toast.error('Audit log retention must be at least 30 days')
      return
    }
    if (parseInt(retentionSettings.patientDataRetention) < 1) {
      toast.error('Patient data retention must be at least 1 year')
      return
    }
    toast.success('Retention settings saved successfully')
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="h-5 w-5" />
            Platform Configuration
          </CardTitle>
          <CardDescription>Global platform settings and configuration</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="platformName">Platform Name</Label>
            <Input
              id="platformName"
              value={platformConfig.platformName}
              onChange={(e) => setPlatformConfig({ ...platformConfig, platformName: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="supportEmail">Support Email</Label>
            <Input
              id="supportEmail"
              type="email"
              value={platformConfig.supportEmail}
              onChange={(e) => setPlatformConfig({ ...platformConfig, supportEmail: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="maxHospitals">Maximum Hospitals</Label>
            <Input
              id="maxHospitals"
              type="number"
              min="1"
              value={platformConfig.maxHospitals}
              onChange={(e) => setPlatformConfig({ ...platformConfig, maxHospitals: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="defaultLanguage">Default Language</Label>
            <Select
              value={platformConfig.defaultLanguage}
              onValueChange={(value) => setPlatformConfig({ ...platformConfig, defaultLanguage: value })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="en">English</SelectItem>
                <SelectItem value="hi">Hindi</SelectItem>
                <SelectItem value="es">Spanish</SelectItem>
                <SelectItem value="fr">French</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button onClick={handlePlatformSave}>Save Platform Settings</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Security Settings
          </CardTitle>
          <CardDescription>Platform-wide security configuration</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="sessionTimeout">Session Timeout (minutes)</Label>
            <Input
              id="sessionTimeout"
              type="number"
              min="5"
              value={securitySettings.sessionTimeout}
              onChange={(e) => setSecuritySettings({ ...securitySettings, sessionTimeout: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="passwordPolicy">Password Policy</Label>
            <Select
              value={securitySettings.passwordPolicy}
              onValueChange={(value) => setSecuritySettings({ ...securitySettings, passwordPolicy: value })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="weak">Weak (6+ characters)</SelectItem>
                <SelectItem value="medium">Medium (8+ characters, 1 number)</SelectItem>
                <SelectItem value="strong">Strong (8+ characters, 1 number, 1 special)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="mfaRequired">MFA Required</Label>
            <Select
              value={securitySettings.mfaRequired}
              onValueChange={(value) => setSecuritySettings({ ...securitySettings, mfaRequired: value })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="optional">Optional</SelectItem>
                <SelectItem value="required">Required for all users</SelectItem>
                <SelectItem value="admin-only">Required for admins only</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button onClick={handleSecuritySave}>Save Security Settings</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="h-5 w-5" />
            Data Retention
          </CardTitle>
          <CardDescription>Configure data retention policies</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="auditRetention">Audit Log Retention (days)</Label>
            <Input
              id="auditRetention"
              type="number"
              min="30"
              value={retentionSettings.auditRetention}
              onChange={(e) => setRetentionSettings({ ...retentionSettings, auditRetention: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="patientDataRetention">Patient Data Retention (years)</Label>
            <Input
              id="patientDataRetention"
              type="number"
              min="1"
              value={retentionSettings.patientDataRetention}
              onChange={(e) => setRetentionSettings({ ...retentionSettings, patientDataRetention: e.target.value })}
            />
          </div>

          <Button onClick={handleRetentionSave}>Save Retention Settings</Button>
        </CardContent>
      </Card>
    </div>
  )
}

