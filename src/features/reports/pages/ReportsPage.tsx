import { useState } from 'react'
import { ChartRenderer } from '../components/ChartRenderer'
import { ReportFilters, ReportFilters as ReportFiltersType } from '../components/ReportFilters'
import { Button } from '@/components/ui/button'
import { Download } from 'lucide-react'
import { usePermissions } from '@/hooks/usePermissions'
import toast from 'react-hot-toast'

export function ReportsPage() {
  const { role } = usePermissions()
  const isSuperAdmin = role === 'super-admin'
  
  const [filters, setFilters] = useState<ReportFiltersType>({
    startDate: new Date(new Date().setDate(new Date().getDate() - 30)),
    endDate: new Date(),
    department: 'all',
    reportType: 'revenue',
  })

  const handleExportReport = () => {
    // In real app, would generate and download report
    const reportData = {
      filters,
      generatedAt: new Date().toISOString(),
      type: isSuperAdmin ? 'platform-wide' : 'hospital-specific',
      scope: isSuperAdmin ? 'All Hospitals' : 'This Hospital'
    }
    // Simulate export
    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `report-${new Date().toISOString().split('T')[0]}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    toast.success('Report exported successfully')
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4">
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl sm:text-3xl font-bold">Reports & Analytics</h1>
          <p className="text-sm sm:text-base text-muted-foreground">
            {isSuperAdmin ? 'Platform-wide reports and analytics' : 'Generate reports and view analytics'}
          </p>
        </div>
        <Button onClick={handleExportReport} className="w-full sm:w-auto">
          <Download className="mr-2 h-4 w-4" />
          <span className="hidden sm:inline">Export Report</span>
          <span className="sm:hidden">Export</span>
        </Button>
      </div>

      <ReportFilters onFilterChange={setFilters} />
      <ChartRenderer />
    </div>
  )
}

