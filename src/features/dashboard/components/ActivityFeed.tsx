import { useQuery } from '@tanstack/react-query'
import { useAuthStore } from '@/store/authStore'
import { getAuditLogs } from '@/lib/utils/auditLogger'
import { Badge } from '@/components/ui/badge'
import { User, FileText, DollarSign, Calendar, Stethoscope } from 'lucide-react'



const getActivityIcon = (entity: string) => {
  switch (entity) {
    case 'PATIENT':
      return User
    case 'PRESCRIPTION':
      return Stethoscope
    case 'INVOICE':
      return DollarSign
    case 'APPOINTMENT':
      return Calendar
    default:
      return FileText
  }
}

export function ActivityFeed() {
  const { user } = useAuthStore()

  const { data: activities = [], isLoading } = useQuery({
    queryKey: ['recent-activities', user?.hospitalId],
    queryFn: async () => {
      await new Promise(resolve => setTimeout(resolve, 300))
      // Filter logs by hospitalId if user is not super-admin (or just filter for everyone by their hospitalId)
      const logs = getAuditLogs({
        hospitalId: user?.role === 'super-admin' ? undefined : user?.hospitalId
      })
      return logs.slice(0, 10)
    },
  })

  if (isLoading) {
    return <div className="text-center py-4 text-sm text-muted-foreground">Loading activities...</div>
  }

  if (activities.length === 0) {
    return <div className="text-center py-4 text-sm text-muted-foreground">No recent activity</div>
  }

  return (
    <div className="space-y-3">
      {activities.map((activity) => {
        const Icon = getActivityIcon(activity.entity)
        const timeAgo = Math.floor((Date.now() - activity.timestamp.getTime()) / 1000 / 60)
        const timeText = timeAgo < 60 ? `${timeAgo}m ago` :
          timeAgo < 1440 ? `${Math.floor(timeAgo / 60)}h ago` :
            `${Math.floor(timeAgo / 1440)}d ago`

        return (
          <div key={activity.id} className="flex items-start gap-3 p-2 rounded-lg hover:bg-accent">
            <div className="p-1.5 bg-primary/10 rounded">
              <Icon className="h-4 w-4 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-sm font-medium truncate">{activity.userName}</span>
                <Badge variant="outline" className="text-xs">{activity.action}</Badge>
              </div>
              <p className="text-xs text-muted-foreground truncate">{activity.details}</p>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-xs text-muted-foreground">{timeText}</span>
                {activity.emergencyOverride && (
                  <Badge variant="destructive" className="text-xs">Emergency</Badge>
                )}
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

