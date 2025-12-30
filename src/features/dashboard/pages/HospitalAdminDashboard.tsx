import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { KpiCard } from '../components/KpiCard'
import { ActivityFeed } from '../components/ActivityFeed'
import { getMockAppointments } from '@/services/mock/appointmentData'
import { getMockInvoices } from '@/services/mock/billingService'
import { getMockBeds } from '@/services/mock/wardService'
import { getMockUsers } from '@/services/mock/staffData'
import { formatCurrency } from '@/lib/utils'
import { useAuthStore } from '@/store/authStore'
import {
  Building2,
  TrendingUp,
  Users,
  Activity,
  AlertTriangle,
  FileText,
  ShieldCheck,
  Stethoscope
} from 'lucide-react'

export function HospitalAdminDashboard() {
  const { user } = useAuthStore()

  // Get all mock data
  const allAppointments = getMockAppointments()
  const allInvoices = getMockInvoices()
  const allBeds = getMockBeds()
  const allStaff = getMockUsers()
  const hospitalId = user?.hospitalId

  const appointments = hospitalId ? allAppointments.filter(a => a.hospitalId === hospitalId) : []
  const invoices = hospitalId ? allInvoices.filter(i => i.hospitalId === hospitalId) : []
  const beds = hospitalId ? allBeds.filter(b => b.hospitalId === hospitalId) : []
  const staff = hospitalId ? allStaff.filter(u => u.hospitalId === hospitalId && u.role !== 'patient') : []

  // KPIs
  const todayPatients = appointments.length
  const todayRevenue = invoices.reduce((sum, inv) => sum + (inv.paid || 0), 0)
  const totalBeds = beds.length
  const occupiedBeds = beds.filter(b => b.status === 'occupied').length
  const bedOccupancy = totalBeds > 0 ? Math.round((occupiedBeds / totalBeds) * 100) : 0
  const staffOnDuty = staff.length

  // Greeting
  const getGreeting = () => {
    const hour = new Date().getHours()
    if (hour < 12) return 'Good Morning'
    if (hour < 18) return 'Good Afternoon'
    return 'Good Evening'
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">

      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            {getGreeting()}, Admin
          </h1>
          <p className="text-muted-foreground flex items-center gap-2">
            <Building2 className="w-4 h-4 text-blue-500" />
            <span className="font-medium text-slate-700 dark:text-slate-300">
              {hospitalId || 'General Hospital'}
            </span>
            <span className="text-slate-400">•</span>
            <span className="text-green-600 font-medium bg-green-50 px-2 py-0.5 rounded text-xs flex items-center">
              <ShieldCheck className="w-3 h-3 mr-1" /> Compliant
            </span>
          </p>
        </div>
        <div className="flex gap-2">
          <Button className="bg-blue-700 hover:bg-blue-800 text-white shadow-md">
            <FileText className="mr-2 h-4 w-4" />
            Generate Daily Report
          </Button>
        </div>
      </div>

      {/* KPI Cards - Business & Operations Focused */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="bg-gradient-to-br from-blue-50 to-white dark:from-blue-900/20 dark:to-slate-900 border-blue-100 dark:border-blue-900 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 p-3 opacity-5">
            <Users className="w-24 h-24" />
          </div>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
            <CardTitle className="text-sm font-medium text-blue-900 dark:text-blue-100">
              Today's Patients
            </CardTitle>
            <Users className="h-4 w-4 text-blue-600 dark:text-blue-400" />
          </CardHeader>
          <CardContent className="relative z-10">
            <div className="text-2xl font-bold text-blue-700 dark:text-blue-300">{todayPatients}</div>
            <p className="text-xs text-blue-600/80 dark:text-blue-400/80 flex items-center">
              <TrendingUp className="w-3 h-3 mr-1" /> +12% from yesterday
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-emerald-50 to-white dark:from-emerald-900/20 dark:to-slate-900 border-emerald-100 dark:border-emerald-900 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 p-3 opacity-5">
            <FileText className="w-24 h-24" />
          </div>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
            <CardTitle className="text-sm font-medium text-emerald-900 dark:text-emerald-100">
              Revenue (Today)
            </CardTitle>
            <span className="font-bold text-lg text-emerald-600">₹</span>
          </CardHeader>
          <CardContent className="relative z-10">
            <div className="text-2xl font-bold text-emerald-700 dark:text-emerald-300">{formatCurrency(todayRevenue)}</div>
            <p className="text-xs text-emerald-600/80 dark:text-emerald-400/80">
              Invoiced today
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-50 to-white dark:from-orange-900/20 dark:to-slate-900 border-orange-100 dark:border-orange-900 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 p-3 opacity-5">
            <Activity className="w-24 h-24" />
          </div>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
            <CardTitle className="text-sm font-medium text-orange-900 dark:text-orange-100">
              Bed Occupancy
            </CardTitle>
            <Activity className="h-4 w-4 text-orange-600 dark:text-orange-400" />
          </CardHeader>
          <CardContent className="relative z-10">
            <div className="text-2xl font-bold text-orange-700 dark:text-orange-300">{bedOccupancy}%</div>
            <p className="text-xs text-orange-600/80 dark:text-orange-400/80">
              {occupiedBeds}/{totalBeds} Beds active
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-indigo-50 to-white dark:from-indigo-900/20 dark:to-slate-900 border-indigo-100 dark:border-indigo-900 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 p-3 opacity-5">
            <Stethoscope className="w-24 h-24" />
          </div>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
            <CardTitle className="text-sm font-medium text-indigo-900 dark:text-indigo-100">
              Staff Active
            </CardTitle>
            <Stethoscope className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          </CardHeader>
          <CardContent className="relative z-10">
            <div className="text-2xl font-bold text-indigo-700 dark:text-indigo-300">{staffOnDuty}</div>
            <p className="text-xs text-indigo-600/80 dark:text-indigo-400/80">
              Doctors & Nurses on shift
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        {/* Main Content (Activity) */}
        <Card className="col-span-1 lg:col-span-4 border-slate-200 dark:border-slate-800 shadow-md">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Hospital-wide audit log</CardDescription>
          </CardHeader>
          <CardContent>
            <ActivityFeed />
          </CardContent>
        </Card>

        {/* Side Panel (Reports & Quick Actions) */}
        <div className="space-y-4 col-span-1 lg:col-span-3">

          {/* Regulatory Compliance Quick Access */}
          <Card className="border-l-4 border-l-blue-600 shadow-sm">
            <CardHeader className="pb-3 bg-blue-50/50 dark:bg-blue-900/10">
              <CardTitle className="text-base font-semibold flex items-center text-blue-900 dark:text-blue-100">
                <ShieldCheck className="w-4 h-4 mr-2 text-blue-600" />
                Regulatory Compliance
              </CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3 pt-4">
              <div className="flex items-center justify-between p-3 border border-slate-100 rounded-lg hover:bg-slate-50 hover:border-blue-200 cursor-pointer transition-all group bg-white">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-red-100 rounded-md group-hover:bg-red-200 transition-colors">
                    <AlertTriangle className="w-4 h-4 text-red-600" />
                  </div>
                  <div>
                    <span className="text-sm font-semibold block text-slate-700">Police Intimation (MLC)</span>
                    <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Required Daily</span>
                  </div>
                </div>
                <Button size="sm" variant="ghost" className="text-blue-600 h-8">View</Button>
              </div>

              <div className="flex items-center justify-between p-3 border border-slate-100 rounded-lg hover:bg-slate-50 hover:border-blue-200 cursor-pointer transition-all group bg-white">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-100 rounded-md group-hover:bg-blue-200 transition-colors">
                    <FileText className="w-4 h-4 text-blue-600" />
                  </div>
                  <div>
                    <span className="text-sm font-semibold block text-slate-700">GST Summary</span>
                    <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Monthly</span>
                  </div>
                </div>
                <Button size="sm" variant="ghost" className="text-blue-600 h-8">View</Button>
              </div>
            </CardContent>
          </Card>

          {/* Department Status Mock */}
          <Card className="shadow-sm">
            <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800">
              <CardTitle className="text-base font-semibold">Department Status</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-4">
              <div className="flex justify-between items-center text-sm">
                <span className="flex items-center text-slate-600">
                  <div className="w-2 h-2 rounded-full bg-green-500 mr-2"></div>
                  Designated COVID Ward
                </span>
                <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200 font-normal">Active</Badge>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="flex items-center text-slate-600">
                  <div className="w-2 h-2 rounded-full bg-green-500 mr-2"></div>
                  General Surgery
                </span>
                <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200 font-normal">Running</Badge>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="flex items-center text-slate-600">
                  <div className="w-2 h-2 rounded-full bg-yellow-500 mr-2 animate-pulse"></div>
                  ICU (New Block)
                </span>
                <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200 font-normal">High Load</Badge>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
