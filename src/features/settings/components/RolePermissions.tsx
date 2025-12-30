import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { PERMISSION_MATRIX } from '@/lib/utils/permissionMatrix'
import { UserRole, Permission } from '@/types/user'
import { Shield, CheckCircle, XCircle } from 'lucide-react'

const allPermissions: Permission[] = [
  // Patient access permissions
  'view:patient:full',
  'view:patient:limited',
  'view:patient:demographics',
  'view:patient:assigned',
  'view:patient:department',
  'view:patient:limited:emr',
  'view:own:medical:records',
  // Clinical permissions
  'write:prescription',
  'order:lab',
  'order:radiology',
  'administer:medication',
  'update:vitals',
  'document:consultation',
  'document:basic:care',
  // Operational permissions
  'manage:appointments',
  'process:billing',
  'manage:inventory',
  'view:reports',
  'view:financial:reports',
  // Administrative permissions
  'manage:staff',
  'manage:users',
  'configure:system',
  'configure:hospital:settings',
  'configure:platform:settings',
  'emergency:override',
  'view:audit:logs',
  // Super Admin specific
  'manage:hospitals',
  'view:all:hospitals',
  'manage:subscriptions',
  'view:system:health',
]

export function RolePermissions() {
  const roles: UserRole[] = [
    'super-admin',
    'hospital-admin',
    'doctor',
    'nurse',
    'receptionist',
    'pharmacist',
    'lab-technician',
    'patient',
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shield className="h-5 w-5" />
          Role Permissions Matrix
        </CardTitle>
        <CardDescription>Configure permissions for each role</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b">
                <th className="text-left p-2">Permission</th>
                {roles.map((role) => (
                  <th key={role} className="text-center p-2">
                    <Badge variant="outline" className="text-xs">
                      {role.replace('-', ' ')}
                    </Badge>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {allPermissions.map((permission) => (
                <tr key={permission} className="border-b hover:bg-accent">
                  <td className="p-2 font-mono text-xs">{permission}</td>
                  {roles.map((role) => {
                    const hasPermission = PERMISSION_MATRIX[role]?.includes(permission) || false
                    return (
                      <td key={role} className="text-center p-2">
                        {hasPermission ? (
                          <CheckCircle className="h-4 w-4 text-green-500 mx-auto" />
                        ) : (
                          <XCircle className="h-4 w-4 text-gray-400 mx-auto" />
                        )}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  )
}

