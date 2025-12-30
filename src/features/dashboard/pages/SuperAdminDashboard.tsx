import { useQuery } from '@tanstack/react-query'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { KpiCard } from '../components/KpiCard'
import { ActivityFeed } from '../components/ActivityFeed'
import { QuickActions } from '../components/QuickActions'
import { getMockUsers } from '@/services/mock/staffData'
import { getMockInvoices } from '@/services/mock/billingService'
import { formatCurrency } from '@/lib/utils'

const getSuperAdminDashboardData = async () => {
  await new Promise(resolve => setTimeout(resolve, 300))
  const users = getMockUsers()
  const activeUsers = users.filter(u => u.role !== 'patient').length
  
  const invoices = getMockInvoices()
  const totalRevenue = invoices.reduce((sum, inv) => sum + inv.total, 0)

  return {
    totalHospitals: 25,
    activeUsers: activeUsers > 0 ? activeUsers : 1234,
    platformRevenue: totalRevenue > 0 ? totalRevenue : 2500000,
    systemUptime: 99.98,
  }
}

export function SuperAdminDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['super-admin-dashboard'],
    queryFn: getSuperAdminDashboardData,
  })

  if (isLoading) {
    return <div className="text-center py-8 text-muted-foreground">Loading dashboard...</div>
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold">Super Admin Dashboard</h1>
        <p className="text-sm sm:text-base text-muted-foreground">Platform-wide management and monitoring</p>
      </div>

      <div className="grid gap-3 sm:gap-4 grid-cols-2 lg:grid-cols-4">
        <KpiCard 
          title="Total Hospitals" 
          value={data?.totalHospitals?.toString() || '25'} 
          change="+3 this month" 
          trend="up"
        />
        <KpiCard 
          title="Active Users" 
          value={data?.activeUsers?.toLocaleString() || '1,234'} 
          change="+12%" 
          trend="up"
        />
        <KpiCard 
          title="Platform Revenue" 
          value={data?.platformRevenue ? formatCurrency(data.platformRevenue) : '₹2.5M'} 
          change="+8%" 
          trend="up"
        />
        <KpiCard 
          title="System Uptime" 
          value={`${data?.systemUptime || 99.98}%`} 
          change="Stable" 
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Platform-wide events</CardDescription>
          </CardHeader>
          <CardContent>
            <ActivityFeed />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Common tasks</CardDescription>
          </CardHeader>
          <CardContent>
            <QuickActions />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

