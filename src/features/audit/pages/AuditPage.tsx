import { useState } from 'react'
import { AuditLogTable } from '../components/AuditLogTable'
import { AuditFilters } from '../components/AuditFilters'
import { usePermissions } from '@/hooks/usePermissions'

export function AuditPage() {
  const { role } = usePermissions()
  const isSuperAdmin = role === 'super-admin'
  const [filters, setFilters] = useState<any>({})

  return (
    <div className="space-y-4 sm:space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold">Audit Logs</h1>
        <p className="text-sm sm:text-base text-muted-foreground">
          {isSuperAdmin ? 'Platform-wide system audit trail' : 'View system audit trail'}
        </p>
      </div>

      <AuditFilters onFilterChange={setFilters} />
      <AuditLogTable filters={filters} />
    </div>
  )
}

