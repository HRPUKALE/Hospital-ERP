import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  Activity,
  AlertTriangle,
  CheckCircle,
  Clock,
  Package,
  Pill,
  TrendingUp
} from 'lucide-react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { getPendingPrescriptions } from '@/services/mock/pharmacyService'
import { getLowStockItems, getMockInventory } from '@/services/mock/inventoryService'

// Mock data for the activity chart
const activityData = [
  { time: '08:00', dispensed: 12 },
  { time: '09:00', dispensed: 19 },
  { time: '10:00', dispensed: 25 },
  { time: '11:00', dispensed: 32 },
  { time: '12:00', dispensed: 28 },
  { time: '13:00', dispensed: 15 },
  { time: '14:00', dispensed: 22 },
  { time: '15:00', dispensed: 30 },
  { time: '16:00', dispensed: 28 },
]

const getPharmacistDashboardData = async () => {
  await new Promise(resolve => setTimeout(resolve, 300))
  const pendingPrescriptions = getPendingPrescriptions()
  const inventory = getMockInventory()
  const lowStockItems = getLowStockItems()

  // Calculate expiring items (mock logic: items expiring within 30 days)
  const today = new Date()
  const thirtyDaysFromNow = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000)
  const expiringItems = inventory.filter(item =>
    item.expiryDate && new Date(item.expiryDate) <= thirtyDaysFromNow && new Date(item.expiryDate) >= today
  )

  const inventoryValue = inventory.reduce((sum, item) =>
    sum + (item.currentStock * item.unitPrice), 0
  )

  return {
    pendingPrescriptions,
    lowStockItems,
    expiringItems,
    inventoryValue,
    dispensedToday: 156, // Mock value
  }
}

export function PharmacistDashboard() {
  const navigate = useNavigate()
  const { data, isLoading } = useQuery({
    queryKey: ['pharmacist-dashboard'],
    queryFn: getPharmacistDashboardData,
  })

  if (isLoading) {
    return <div className="flex items-center justify-center h-96 text-muted-foreground">Loading dashboard...</div>
  }

  const stats = [
    {
      title: "Pending Prescriptions",
      value: data?.pendingPrescriptions.length || 0,
      description: "Requires verification",
      icon: Clock,
      color: "text-blue-500",
      bgColor: "bg-blue-500/10",
    },
    {
      title: "Critical Low Stock",
      value: data?.lowStockItems.length || 0,
      description: "Items below minimum",
      icon: AlertTriangle,
      color: "text-red-500",
      bgColor: "bg-red-500/10",
    },
    {
      title: "Expiring Soon",
      value: data?.expiringItems.length || 0,
      description: "Within 30 days",
      icon: Activity,
      color: "text-orange-500",
      bgColor: "bg-orange-500/10",
    },
    {
      title: "Dispensed Today",
      value: data?.dispensedToday || 0,
      description: "+12% from yesterday",
      icon: Pill,
      color: "text-green-500",
      bgColor: "bg-green-500/10",
    },
  ]

  return (
    <div className="space-y-6 animate-in fade-in-50 duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Pharmacy Overview</h1>
          <p className="text-muted-foreground mt-1">Manage prescriptions, inventory, and dispensing tasks.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => navigate('/inventory')}>
            <Package className="mr-2 h-4 w-4" />
            Inventory Report
          </Button>
          <Button onClick={() => navigate('/pharmacy')}>
            <CheckCircle className="mr-2 h-4 w-4" />
            Verify Prescriptions
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, index) => (
          <Card key={index} className="hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {stat.title}
              </CardTitle>
              <div className={`p-2 rounded-full ${stat.bgColor}`}>
                <stat.icon className={`h-4 w-4 ${stat.color}`} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {stat.description}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        {/* Urgent Tasks - Pending Prescriptions */}
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Urgent Prescriptions</CardTitle>
            <CardDescription>
              Recent prescriptions waiting for pharmacist verification.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Prescription ID</TableHead>
                  <TableHead>Doctor</TableHead>
                  <TableHead>Items</TableHead>
                  <TableHead>Time</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data?.pendingPrescriptions.slice(0, 5).map((prescription) => (
                  <TableRow key={prescription.id} className="cursor-pointer hover:bg-muted/50" onClick={() => navigate('/pharmacy')}>
                    <TableCell className="font-medium">{prescription.id}</TableCell>
                    <TableCell>{prescription.doctorName}</TableCell>
                    <TableCell>{prescription.items.length} meds</TableCell>
                    <TableCell className="text-muted-foreground">
                      {new Date(prescription.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="bg-blue-100 text-blue-800 hover:bg-blue-100">
                        Pending
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
                {(!data?.pendingPrescriptions || data.pendingPrescriptions.length === 0) && (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-6 text-muted-foreground">
                      No pending prescriptions.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
            <div className="mt-4 flex justify-end">
              <Button variant="ghost" size="sm" className="text-blue-600" onClick={() => navigate('/pharmacy')}>
                View All Pending <TrendingUp className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Stock Alerts & Stats */}
        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Stock & Activity</CardTitle>
            <CardDescription>
              Inventory alerts and dispensing trends.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <h4 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Critical Alerts</h4>
              <div className="space-y-3">
                {data?.lowStockItems.slice(0, 3).map((item) => (
                  <div key={item.id} className="flex items-center justify-between p-3 border rounded-lg bg-red-50/50">
                    <div className="flex items-center gap-3">
                      <AlertTriangle className="h-4 w-4 text-red-500" />
                      <div>
                        <div className="font-medium text-sm">{item.name}</div>
                        <div className="text-xs text-red-600 font-medium">
                          Only {item.currentStock} {item.unit} left (Min: {item.minStock})
                        </div>
                      </div>
                    </div>
                    <Button size="sm" variant="outline" className="h-7 text-xs border-red-200 hover:bg-red-100 hover:text-red-700" onClick={() => navigate('/inventory')}>
                      Order
                    </Button>
                  </div>
                ))}
                {(!data?.lowStockItems || data.lowStockItems.length === 0) && (
                  <div className="text-sm text-muted-foreground text-center py-2">All stock levels normal.</div>
                )}
              </div>
            </div>

            <div className="pt-4 border-t">
              <h4 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-4">Dispensing Activity (Today)</h4>
              <div className="h-[180px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={activityData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis
                      dataKey="time"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(value) => `${value}`}
                    />
                    <Tooltip
                      cursor={{ fill: 'transparent' }}
                      contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                    />
                    <Bar
                      dataKey="dispensed"
                      fill="hsl(var(--primary))"
                      radius={[4, 4, 0, 0]}
                      barSize={20}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
