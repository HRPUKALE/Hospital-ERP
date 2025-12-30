import { useState, useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { getAuditLogs } from '@/lib/utils/auditLogger'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Pagination } from '@/components/ui/pagination'
import { formatDateTime } from '@/lib/utils'
import { getMockAuditLogs } from '@/services/mock/auditData'

const ITEMS_PER_PAGE = 20

interface AuditLogTableProps {
  filters?: {
    userId?: string
    userRole?: string
    action?: string
    entity?: string
    patientId?: string
  }
}

export function AuditLogTable({ filters }: AuditLogTableProps) {
  const [currentPage, setCurrentPage] = useState(1)

  const { data: logs = [], isLoading } = useQuery({
    queryKey: ['audit-logs', filters],
    queryFn: async () => {
      // Use mock data if no real logs exist
      const realLogs = getAuditLogs(filters as any)
      if (realLogs.length === 0) {
        const mockLogs = getMockAuditLogs()
        // Apply filters to mock logs
        let filtered = mockLogs
        if (filters?.userId) {
          filtered = filtered.filter(log => log.userId === filters.userId)
        }
        if (filters?.userRole) {
          filtered = filtered.filter(log => log.userRole === filters.userRole)
        }
        if (filters?.action) {
          filtered = filtered.filter(log => log.action === filters.action)
        }
        if (filters?.entity) {
          filtered = filtered.filter(log => log.entity === filters.entity)
        }
        if (filters?.patientId) {
          filtered = filtered.filter(log => log.patientId === filters.patientId)
        }
        return filtered
      }
      return realLogs
    },
  })

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1)
  }, [filters?.userId, filters?.userRole, filters?.action, filters?.entity, filters?.patientId])

  // Calculate pagination
  const totalPages = Math.ceil(logs.length / ITEMS_PER_PAGE)
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE
  const endIndex = startIndex + ITEMS_PER_PAGE
  const paginatedLogs = logs.slice(startIndex, endIndex)

  if (isLoading) {
    return <div className="text-center py-8">Loading audit logs...</div>
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Audit Trail</CardTitle>
        <CardDescription>
          {logs.length} log entries
          {logs.length > ITEMS_PER_PAGE && ` • Page ${currentPage} of ${totalPages}`}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto -mx-3 sm:mx-0">
          <table className="w-full text-xs sm:text-sm min-w-[600px]">
            <thead>
              <tr className="border-b">
                <th className="text-left p-2 whitespace-nowrap">Timestamp</th>
                <th className="text-left p-2 whitespace-nowrap">User</th>
                <th className="text-left p-2 whitespace-nowrap">Action</th>
                <th className="text-left p-2 whitespace-nowrap hidden md:table-cell">Entity</th>
                <th className="text-left p-2 whitespace-nowrap hidden lg:table-cell">Details</th>
                <th className="text-left p-2 whitespace-nowrap hidden xl:table-cell">IP Address</th>
                <th className="text-left p-2 whitespace-nowrap hidden xl:table-cell">Device</th>
                <th className="text-left p-2 whitespace-nowrap">Security</th>
              </tr>
            </thead>
            <tbody>
              {paginatedLogs.map((log) => (
                <tr key={log.id} className="border-b hover:bg-accent">
                  <td className="p-2 whitespace-nowrap">{formatDateTime(log.timestamp)}</td>
                  <td className="p-2">
                    <div>
                      <div className="font-medium truncate max-w-[100px] sm:max-w-none">{log.userName}</div>
                      <div className="text-xs text-muted-foreground hidden sm:block">{log.userRole}</div>
                    </div>
                  </td>
                  <td className="p-2">
                    <Badge variant="outline" className="text-xs">{log.action}</Badge>
                  </td>
                  <td className="p-2 hidden md:table-cell">{log.entity}</td>
                  <td className="p-2 hidden lg:table-cell truncate max-w-[200px]" title={log.details}>{log.details}</td>
                  <td className="p-2 hidden xl:table-cell font-mono text-xs">{log.ipAddress}</td>
                  <td className="p-2 hidden xl:table-cell text-xs truncate max-w-[150px]" title={log.deviceInfo}>{log.deviceInfo}</td>
                  <td className="p-2">
                    <div className="flex flex-col gap-1">
                      {log.emergencyOverride && (
                        <Badge variant="destructive" className="text-[10px] py-0">Emergency</Badge>
                      )}
                      {log.action === 'DELETE' && (
                        <Badge variant="outline" className="text-[10px] py-0 border-red-500 text-red-500">Critical</Badge>
                      )}
                      {(log.action === 'EXPORT' || log.action === 'PRINT') && (
                        <Badge variant="outline" className="text-[10px] py-0 border-blue-500 text-blue-500">Exfiltration</Badge>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {totalPages > 1 && (
          <div className="pt-4 border-t mt-4">
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
              itemsPerPage={ITEMS_PER_PAGE}
              totalItems={logs.length}
            />
          </div>
        )}
      </CardContent>
    </Card>
  )
}

