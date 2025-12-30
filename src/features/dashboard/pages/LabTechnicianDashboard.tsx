import { useQuery } from '@tanstack/react-query'
import { KpiCard } from '../components/KpiCard'
import { getPendingLabOrders, getMockLabResults } from '@/services/mock/labService'
import { getLabTestCatalog } from '@/services/mock/labData'

const getLabDashboardData = async () => {
  await new Promise(resolve => setTimeout(resolve, 300))
  const pendingOrders = getPendingLabOrders()
  const urgentOrders = pendingOrders.filter(order =>
    order.priority === 'Urgent' || order.priority === 'Stat'
  ).length

  // Calculate overdue tests
  const catalog = getLabTestCatalog()
  const overdueTests = pendingOrders.filter(order => {
    // Find the test in catalog to get TAT
    const testDef = catalog.find(t => t.code === order.testId) || catalog.find(t => t.name === order.testName)
    const tatHours = testDef?.tat ? parseInt(testDef.tat.match(/(\d+)/)?.[0] || '24') : 24
    const deadline = new Date(order.orderedAt.getTime() + tatHours * 60 * 60 * 1000)
    return new Date() > deadline
  }).length

  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const results = getMockLabResults()
  const completedToday = results.filter(result => {
    const resultDate = new Date(result.reportedAt)
    resultDate.setHours(0, 0, 0, 0)
    return resultDate.getTime() === today.getTime()
  }).length

  const criticalResults = results.filter(result =>
    result.parameters?.some(param => param.status === 'Critical')
  ).length

  return {
    pendingTests: pendingOrders.length,
    urgentTests: urgentOrders,
    completedToday,
    criticalValues: criticalResults,
    overdueTests // New metric
  }
}

export function LabTechnicianDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['lab-technician-dashboard'],
    queryFn: getLabDashboardData,
  })

  if (isLoading) {
    return <div className="text-center py-8 text-muted-foreground">Loading dashboard...</div>
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold">Lab Technician Dashboard</h1>
        <p className="text-sm sm:text-base text-muted-foreground">Test orders and results</p>
      </div>

      <div className="grid gap-3 sm:gap-4 grid-cols-2 lg:grid-cols-4">
        <KpiCard
          title="Pending Tests"
          value={data?.pendingTests?.toString() || '0'}
          change={`${data?.overdueTests || 0} overdue`}
          trend={data && data.overdueTests > 5 ? 'down' : 'neutral'}
        />
        <KpiCard
          title="Completed Today"
          value={data?.completedToday?.toString() || '0'}
          change="+12%"
          trend="up"
        />
        <KpiCard
          title="Critical Values"
          value={data?.criticalValues?.toString() || '0'}
          change="Action needed"
        />
        <KpiCard
          title="Equipment Status"
          value="All OK"
          change="Normal"
        />
      </div>
    </div>
  )
}

