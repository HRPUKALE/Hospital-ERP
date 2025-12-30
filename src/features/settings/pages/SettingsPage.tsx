import { useState, useEffect, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { HospitalSettings } from '../components/HospitalSettings'
import { PlatformSettings } from '../components/PlatformSettings'
import { HospitalManagement } from '../components/HospitalManagement'
import { SubscriptionManagement } from '../components/SubscriptionManagement'
import { SystemHealth } from '../components/SystemHealth'
import { RolePermissions } from '../components/RolePermissions'
import { ServiceMaster } from '../components/ServiceMaster'
import { DoctorScheduleSettings } from '../components/DoctorScheduleSettings'
import { usePermissions } from '@/hooks/usePermissions'
import { Building2, Shield, Globe, CreditCard, Activity, Tag, CalendarClock } from 'lucide-react'

export function SettingsPage() {
  const { role } = usePermissions()
  const isSuperAdmin = role === 'super-admin'
  const isDoctor = role === 'doctor'

  const [searchParams, setSearchParams] = useSearchParams()
  const tabFromUrl = searchParams.get('tab')
  const isUserAction = useRef(false)

  // Determine initial tab: from URL, or default based on role
  const getInitialTab = () => {
    if (tabFromUrl) {
      if (isSuperAdmin) {
        if (['platform', 'hospitals', 'subscriptions', 'health', 'permissions'].includes(tabFromUrl)) return tabFromUrl
      } else if (isDoctor) {
        if (['schedule'].includes(tabFromUrl)) return tabFromUrl
      } else {
        if (['hospital', 'services', 'permissions'].includes(tabFromUrl)) return tabFromUrl
      }
    }
    if (isSuperAdmin) return 'platform'
    if (isDoctor) return 'schedule'
    return 'hospital'
  }

  const [activeTab, setActiveTab] = useState(getInitialTab)

  // Handle tab change from user action
  const handleTabChange = (value: string) => {
    isUserAction.current = true
    setActiveTab(value)
    setSearchParams({ tab: value }, { replace: true })
    setTimeout(() => {
      isUserAction.current = false
    }, 100)
  }

  // Sync with URL changes
  useEffect(() => {
    if (!isUserAction.current && tabFromUrl && tabFromUrl !== activeTab) {
      const validTabs = isSuperAdmin
        ? ['platform', 'hospitals', 'subscriptions', 'health', 'permissions']
        : isDoctor ? ['schedule']
          : ['hospital', 'services', 'permissions']

      if (validTabs.includes(tabFromUrl)) {
        setActiveTab(tabFromUrl)
      }
    }
  }, [tabFromUrl, isSuperAdmin, isDoctor])

  return (
    <div className="space-y-4 sm:space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold">Settings</h1>
        <p className="text-sm sm:text-base text-muted-foreground">
          {isSuperAdmin ? 'Platform-wide configuration' : isDoctor ? 'My Availability & Preferences' : 'System configuration'}
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={handleTabChange} className="space-y-4">
        <TabsList className="flex-wrap">
          {isSuperAdmin && (
            <>
              <TabsTrigger value="platform"><Globe className="mr-2 h-4 w-4" />Platform Settings</TabsTrigger>
              <TabsTrigger value="hospitals"><Building2 className="mr-2 h-4 w-4" />Hospitals</TabsTrigger>
              <TabsTrigger value="subscriptions"><CreditCard className="mr-2 h-4 w-4" />Subscriptions</TabsTrigger>
              <TabsTrigger value="health"><Activity className="mr-2 h-4 w-4" />System Health</TabsTrigger>
              <TabsTrigger value="permissions"><Shield className="mr-2 h-4 w-4" />Permissions</TabsTrigger>
            </>
          )}

          {isDoctor && (
            <>
              <TabsTrigger value="schedule"><CalendarClock className="mr-2 h-4 w-4" />Availability Schedule</TabsTrigger>
            </>
          )}

          {!isSuperAdmin && !isDoctor && (
            <>
              <TabsTrigger value="hospital"><Building2 className="mr-2 h-4 w-4" />Hospital Settings</TabsTrigger>
              <TabsTrigger value="services"><Tag className="mr-2 h-4 w-4" />Services & Pricing</TabsTrigger>
              <TabsTrigger value="permissions"><Shield className="mr-2 h-4 w-4" />Role Permissions</TabsTrigger>
            </>
          )}
        </TabsList>

        {/* Super Admin Content */}
        {isSuperAdmin && (
          <>
            <TabsContent value="platform"><PlatformSettings /></TabsContent>
            <TabsContent value="hospitals"><HospitalManagement /></TabsContent>
            <TabsContent value="subscriptions"><SubscriptionManagement /></TabsContent>
            <TabsContent value="health"><SystemHealth /></TabsContent>
            <TabsContent value="permissions"><RolePermissions /></TabsContent>
          </>
        )}

        {/* Doctor Content */}
        {isDoctor && (
          <>
            <TabsContent value="schedule"><DoctorScheduleSettings /></TabsContent>
          </>
        )}

        {/* Hospital Admin Content */}
        {!isSuperAdmin && !isDoctor && (
          <>
            <TabsContent value="hospital"><HospitalSettings /></TabsContent>
            <TabsContent value="services"><ServiceMaster /></TabsContent>
            <TabsContent value="permissions"><RolePermissions /></TabsContent>
          </>
        )}
      </Tabs>
    </div>
  )
}
