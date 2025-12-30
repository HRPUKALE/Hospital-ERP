import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Pagination } from '@/components/ui/pagination'
import { getMockUsers, clearMockUsersCache } from '@/services/mock/staffData'
import { User } from '@/types/user'
import { Search, User as UserIcon, Edit, Trash2, Building2 } from 'lucide-react'
import { useDebounce } from '@/hooks/useDebounce'
import { usePermissions } from '@/hooks/usePermissions'
import { useAuthStore } from '@/store/authStore'
import { useState, useMemo, useEffect } from 'react'
import toast from 'react-hot-toast'

const ITEMS_PER_PAGE = 10

const getStaff = async (): Promise<User[]> => {
  await new Promise(resolve => setTimeout(resolve, 300))
  return getMockUsers().filter(user => user.role !== 'patient')
}

interface StaffDirectoryProps {
  onEdit?: (staff: User) => void
}

export function StaffDirectory({ onEdit }: StaffDirectoryProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const debouncedQuery = useDebounce(searchQuery, 300)
  const { role } = usePermissions()
  const currentUser = useAuthStore((state) => state.user)
  const isSuperAdmin = role === 'super-admin'
  const queryClient = useQueryClient()

  const { data: staff = [], isLoading } = useQuery({
    queryKey: ['staff', debouncedQuery],
    queryFn: getStaff,
  })

  const filteredStaff = useMemo(() => {
    let filtered = staff

    // Filter by hospital for Hospital Admin (Super Admin sees all)
    if (!isSuperAdmin && currentUser?.hospitalId) {
      filtered = filtered.filter(user => user.hospitalId === currentUser.hospitalId)
    }

    // Filter by search query
    if (debouncedQuery) {
      filtered = filtered.filter(user =>
        user.name.toLowerCase().includes(debouncedQuery.toLowerCase()) ||
        user.email.toLowerCase().includes(debouncedQuery.toLowerCase()) ||
        user.role.toLowerCase().includes(debouncedQuery.toLowerCase())
      )
    }

    return filtered
  }, [staff, debouncedQuery, isSuperAdmin, currentUser?.hospitalId])

  // Reset to page 1 when search changes
  useEffect(() => {
    setCurrentPage(1)
  }, [debouncedQuery])

  // Calculate pagination
  const totalPages = Math.ceil(filteredStaff.length / ITEMS_PER_PAGE)
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE
  const endIndex = startIndex + ITEMS_PER_PAGE
  const paginatedStaff = filteredStaff.slice(startIndex, endIndex)

  const handleEdit = (member: User) => {
    if (onEdit) {
      onEdit(member)
    } else {
      toast.success(`Edit ${member.name} - functionality coming soon`)
    }
  }

  const handleDelete = (member: User) => {
    if (confirm(`Are you sure you want to remove ${member.name}?`)) {
      // In a real app, this would be an API call
      // For now, we'll simulate by clearing cache and invalidating query
      clearMockUsersCache()
      queryClient.invalidateQueries({ queryKey: ['staff'] })
      toast.success(`${member.name} removed successfully`)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Staff Directory</CardTitle>
        <CardDescription>
          {filteredStaff.length} staff members
          {isSuperAdmin && ' across all hospitals'}
          {filteredStaff.length > ITEMS_PER_PAGE && ` • Page ${currentPage} of ${totalPages}`}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search staff by name, email, or role..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        {isLoading ? (
          <div className="text-center py-8">Loading...</div>
        ) : filteredStaff.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-muted-foreground">
              {searchQuery ? 'No staff members found matching your search' : 'No staff members found'}
            </p>
          </div>
        ) : (
          <>
            <div className="space-y-2">
              {paginatedStaff.map((member) => (
                <div key={member.id} className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-3 sm:p-4 border rounded-lg hover:bg-accent gap-3 sm:gap-0">
                  <div className="flex items-center gap-3 sm:gap-4 min-w-0 flex-1">
                    <div className="p-2 bg-primary/10 rounded-full flex-shrink-0">
                      <UserIcon className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-medium text-sm sm:text-base truncate">{member.name}</div>
                      <div className="text-xs sm:text-sm text-muted-foreground truncate">
                        {member.email} • {member.employeeId}
                      </div>
                      {member.shift && (
                        <div className="text-xs text-muted-foreground mt-0.5">
                          Shift: {member.shift} {member.shiftTiming ? `(${member.shiftTiming.start} - ${member.shiftTiming.end})` : ''}
                        </div>
                      )}
                      {member.department && (
                        <div className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                          {isSuperAdmin && <Building2 className="h-3 w-3" />}
                          {member.department}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <Badge variant="outline" className="text-xs">{member.role}</Badge>
                    {(isSuperAdmin || role === 'hospital-admin') && (
                      <>
                        <Button variant="ghost" size="icon" onClick={() => handleEdit(member)} className="h-8 w-8" title="Edit staff member">
                          <Edit className="h-3 w-3 sm:h-4 sm:w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDelete(member)} className="h-8 w-8 text-destructive hover:text-destructive" title="Delete staff member">
                          <Trash2 className="h-3 w-3 sm:h-4 sm:w-4" />
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
            {totalPages > 1 && (
              <div className="pt-4 border-t">
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={setCurrentPage}
                  itemsPerPage={ITEMS_PER_PAGE}
                  totalItems={filteredStaff.length}
                />
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  )
}

