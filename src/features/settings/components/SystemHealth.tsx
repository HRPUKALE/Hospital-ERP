import { useQuery } from '@tanstack/react-query'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Activity, Server, Database, Cpu, HardDrive, Wifi, AlertCircle, CheckCircle } from 'lucide-react'

interface SystemMetric {
  name: string
  value: string | number
  status: 'healthy' | 'warning' | 'critical'
  icon: React.ComponentType<{ className?: string }>
}

interface HealthStatus {
  overall: 'healthy' | 'warning' | 'critical'
  uptime: number
  responseTime: number
  activeConnections: number
  databaseStatus: 'connected' | 'disconnected' | 'slow'
  serverLoad: number
  diskUsage: number
  memoryUsage: number
  lastBackup: Date
}

const getSystemHealth = async (): Promise<HealthStatus> => {
  await new Promise(resolve => setTimeout(resolve, 300))
  return {
    overall: 'healthy',
    uptime: 99.98,
    responseTime: 45,
    activeConnections: 1234,
    databaseStatus: 'connected',
    serverLoad: 45,
    diskUsage: 62,
    memoryUsage: 58,
    lastBackup: new Date(Date.now() - 6 * 60 * 60 * 1000), // 6 hours ago
  }
}

export function SystemHealth() {
  const { data: health, isLoading, error } = useQuery({
    queryKey: ['system-health'],
    queryFn: getSystemHealth,
    refetchInterval: 30000, // Refresh every 30 seconds
    retry: 3,
  })

  if (isLoading) {
    return <div className="text-center py-8 text-muted-foreground">Loading system health...</div>
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <div className="text-destructive mb-2">Error loading system health</div>
        <div className="text-sm text-muted-foreground">
          {error instanceof Error ? error.message : 'Unknown error occurred'}
        </div>
      </div>
    )
  }

  if (!health) return null

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy':
      case 'connected':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
      case 'warning':
      case 'slow':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
      case 'critical':
      case 'disconnected':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusIcon = (status: string) => {
    if (status === 'healthy' || status === 'connected') {
      return <CheckCircle className="h-4 w-4" />
    }
    return <AlertCircle className="h-4 w-4" />
  }

  const metrics: SystemMetric[] = [
    {
      name: 'System Uptime',
      value: `${health.uptime}%`,
      status: health.uptime >= 99.9 ? 'healthy' : health.uptime >= 99 ? 'warning' : 'critical',
      icon: Activity,
    },
    {
      name: 'Response Time',
      value: `${health.responseTime}ms`,
      status: health.responseTime < 100 ? 'healthy' : health.responseTime < 500 ? 'warning' : 'critical',
      icon: Cpu,
    },
    {
      name: 'Server Load',
      value: `${health.serverLoad}%`,
      status: health.serverLoad < 70 ? 'healthy' : health.serverLoad < 90 ? 'warning' : 'critical',
      icon: Server,
    },
    {
      name: 'Database Status',
      value: health.databaseStatus,
      status: health.databaseStatus === 'connected' ? 'healthy' : health.databaseStatus === 'slow' ? 'warning' : 'critical',
      icon: Database,
    },
    {
      name: 'Disk Usage',
      value: `${health.diskUsage}%`,
      status: health.diskUsage < 80 ? 'healthy' : health.diskUsage < 90 ? 'warning' : 'critical',
      icon: HardDrive,
    },
    {
      name: 'Memory Usage',
      value: `${health.memoryUsage}%`,
      status: health.memoryUsage < 80 ? 'healthy' : health.memoryUsage < 90 ? 'warning' : 'critical',
      icon: Cpu,
    },
  ]

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5" />
                System Health Overview
              </CardTitle>
              <CardDescription>Real-time platform health monitoring</CardDescription>
            </div>
            <Badge className={getStatusColor(health.overall)}>
              {getStatusIcon(health.overall)}
              <span className="ml-1 capitalize">{health.overall}</span>
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {metrics.map((metric) => {
              const Icon = metric.icon
              return (
                <div key={metric.name} className="p-4 border rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Icon className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm font-medium">{metric.name}</span>
                    </div>
                    <Badge className={getStatusColor(metric.status)} variant="outline">
                      {getStatusIcon(metric.status)}
                    </Badge>
                  </div>
                  <div className="text-2xl font-bold">{metric.value}</div>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Active Connections</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Wifi className="h-5 w-5 text-muted-foreground" />
              <div className="text-3xl font-bold">{health.activeConnections.toLocaleString()}</div>
            </div>
            <p className="text-sm text-muted-foreground mt-2">Current active user sessions</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Last Backup</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Database className="h-5 w-5 text-muted-foreground" />
              <div>
                <div className="text-lg font-semibold">
                  {health.lastBackup.toLocaleString()}
                </div>
                <p className="text-sm text-muted-foreground mt-1">
                  {Math.floor((Date.now() - health.lastBackup.getTime()) / (1000 * 60 * 60))} hours ago
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>System Status</CardTitle>
          <CardDescription>Detailed system component status</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div className="flex items-center gap-3">
                <Server className="h-5 w-5 text-muted-foreground" />
                <div>
                  <div className="font-medium">Application Server</div>
                  <div className="text-sm text-muted-foreground">Running normally</div>
                </div>
              </div>
              <Badge className={getStatusColor('healthy')}>
                <CheckCircle className="h-3 w-3 mr-1" />
                Operational
              </Badge>
            </div>

            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div className="flex items-center gap-3">
                <Database className="h-5 w-5 text-muted-foreground" />
                <div>
                  <div className="font-medium">Database</div>
                  <div className="text-sm text-muted-foreground">
                    {health.databaseStatus === 'connected' ? 'Connected and responsive' : 'Connection issues'}
                  </div>
                </div>
              </div>
              <Badge className={getStatusColor(health.databaseStatus)}>
                {getStatusIcon(health.databaseStatus)}
                <span className="ml-1 capitalize">{health.databaseStatus}</span>
              </Badge>
            </div>

            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div className="flex items-center gap-3">
                <HardDrive className="h-5 w-5 text-muted-foreground" />
                <div>
                  <div className="font-medium">Storage</div>
                  <div className="text-sm text-muted-foreground">
                    {health.diskUsage}% used • {100 - health.diskUsage}% available
                  </div>
                </div>
              </div>
              <Badge className={getStatusColor(health.diskUsage < 80 ? 'healthy' : health.diskUsage < 90 ? 'warning' : 'critical')}>
                {health.diskUsage < 80 ? (
                  <CheckCircle className="h-3 w-3 mr-1" />
                ) : (
                  <AlertCircle className="h-3 w-3 mr-1" />
                )}
                {health.diskUsage < 80 ? 'Normal' : health.diskUsage < 90 ? 'Warning' : 'Critical'}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

