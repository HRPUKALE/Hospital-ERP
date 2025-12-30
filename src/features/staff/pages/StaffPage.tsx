import { useState } from 'react'
import { StaffDirectory } from '../components/StaffDirectory'
import { StaffFormDialog } from '../components/StaffFormDialog'
import { Button } from '@/components/ui/button'
import { Plus } from 'lucide-react'
import { usePermissions } from '@/hooks/usePermissions'
import { User } from '@/types/user'
import { useQueryClient } from '@tanstack/react-query'
import { getMockUsers, clearMockUsersCache } from '@/services/mock/staffData'
import toast from 'react-hot-toast'

export function StaffPage() {
  const { role } = usePermissions()
  const isSuperAdmin = role === 'super-admin'
  const [showAddDialog, setShowAddDialog] = useState(false)
  const [editingStaff, setEditingStaff] = useState<User | null>(null)
  const queryClient = useQueryClient()

  const handleAddStaff = () => {
    setEditingStaff(null)
    setShowAddDialog(true)
  }

  const handleEditStaff = (staff: User) => {
    setEditingStaff(staff)
    setShowAddDialog(true)
  }

  const handleSaveStaff = (staffData: Partial<User>) => {
    // In a real app, this would be an API call
    // For now, we'll simulate by invalidating the query cache
    // and showing a success message
    
    const isEdit = !!staffData.id
    
    // Clear cache to force refresh
    clearMockUsersCache()
    
    // Invalidate and refetch
    queryClient.invalidateQueries({ queryKey: ['staff'] })
    
    toast.success(
      isEdit
        ? `${staffData.name} updated successfully`
        : `${staffData.name} added successfully`
    )
    
    setShowAddDialog(false)
    setEditingStaff(null)
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4">
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl sm:text-3xl font-bold">Staff Management</h1>
          <p className="text-sm sm:text-base text-muted-foreground">
            {isSuperAdmin ? 'Manage staff across all hospitals' : 'Manage hospital staff'}
          </p>
        </div>
        <Button onClick={handleAddStaff} className="w-full sm:w-auto">
          <Plus className="mr-2 h-4 w-4" />
          <span className="hidden sm:inline">Add Staff Member</span>
          <span className="sm:hidden">Add Staff</span>
        </Button>
      </div>
      <StaffDirectory onEdit={handleEditStaff} />
      <StaffFormDialog
        open={showAddDialog}
        onOpenChange={setShowAddDialog}
        staffMember={editingStaff}
        onSave={handleSaveStaff}
      />
    </div>
  )
}

