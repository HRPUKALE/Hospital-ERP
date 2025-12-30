import { Button } from '@/components/ui/button'
import { useNavigate } from 'react-router-dom'
import { usePermissions } from '@/hooks/usePermissions'

export function QuickActions() {
  const navigate = useNavigate()
  const { role } = usePermissions()
  const isSuperAdmin = role === 'super-admin'

  return (
    <div className="space-y-2">
      {isSuperAdmin && (
        <>
          <Button variant="outline" className="w-full" onClick={() => navigate('/settings?tab=hospitals')}>
            Manage Hospitals
          </Button>
          <Button variant="outline" className="w-full" onClick={() => navigate('/settings?tab=health')}>
            System Health
          </Button>
        </>
      )}
      <Button variant="outline" className="w-full" onClick={() => navigate('/settings')}>
        {isSuperAdmin ? 'Platform Settings' : 'System Settings'}
      </Button>
      <Button variant="outline" className="w-full" onClick={() => navigate('/audit')}>
        View Audit Logs
      </Button>
      {isSuperAdmin && (
        <Button variant="outline" className="w-full" onClick={() => navigate('/staff')}>
          Manage Staff
        </Button>
      )}
    </div>
  )
}

