import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts'
import { usePermissions } from '@/hooks/usePermissions'

const revenueData = [
  { month: 'Jan', revenue: 250000, expenses: 180000 },
  { month: 'Feb', revenue: 280000, expenses: 190000 },
  { month: 'Mar', revenue: 320000, expenses: 200000 },
  { month: 'Apr', revenue: 300000, expenses: 195000 },
  { month: 'May', revenue: 350000, expenses: 210000 },
  { month: 'Jun', revenue: 380000, expenses: 220000 },
]

const patientVolumeData = [
  { day: 'Mon', patients: 45 },
  { day: 'Tue', patients: 52 },
  { day: 'Wed', patients: 48 },
  { day: 'Thu', patients: 55 },
  { day: 'Fri', patients: 50 },
  { day: 'Sat', patients: 35 },
  { day: 'Sun', patients: 25 },
]

const departmentData = [
  { name: 'Cardiology', value: 25 },
  { name: 'Orthopedics', value: 20 },
  { name: 'General Medicine', value: 30 },
  { name: 'Pediatrics', value: 15 },
  { name: 'Others', value: 10 },
]

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8']

export function ChartRenderer() {
  const { role } = usePermissions()
  const isSuperAdmin = role === 'super-admin'
  
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Revenue vs Expenses</CardTitle>
          <CardDescription>
            {isSuperAdmin ? 'Platform-wide monthly financial overview' : 'Monthly financial overview'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={revenueData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="revenue" fill="#8884d8" name="Revenue" />
              <Bar dataKey="expenses" fill="#82ca9d" name="Expenses" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Patient Volume</CardTitle>
          <CardDescription>
            {isSuperAdmin ? 'Platform-wide daily patient visits' : 'Daily patient visits'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={patientVolumeData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="day" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="patients" stroke="#8884d8" name="Patients" />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card className="md:col-span-2">
        <CardHeader>
          <CardTitle>Department Distribution</CardTitle>
          <CardDescription>
            {isSuperAdmin ? 'Platform-wide patient distribution by department' : 'Patient distribution by department'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={departmentData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {departmentData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  )
}

