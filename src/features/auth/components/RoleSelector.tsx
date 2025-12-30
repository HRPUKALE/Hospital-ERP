import { UserRole } from '@/types/user'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

const roles: { value: UserRole; label: string; description: string }[] = [
  { value: 'super-admin', label: 'Super Admin', description: 'Platform management' },
  { value: 'hospital-admin', label: 'Hospital Admin', description: 'Hospital management' },
  { value: 'doctor', label: 'Doctor', description: 'Clinical care' },
  { value: 'nurse', label: 'Nurse', description: 'Patient care' },
  { value: 'receptionist', label: 'Receptionist', description: 'Front desk' },
  { value: 'pharmacist', label: 'Pharmacist', description: 'Medication management' },
  { value: 'lab-technician', label: 'Lab Technician', description: 'Diagnostic testing' },
  { value: 'patient', label: 'Patient', description: 'Self-service portal' },
]

export function RoleSelector() {

  return (
    <Card>
      <CardHeader>
        <CardTitle>Select Role</CardTitle>
        <CardDescription>Choose a role to continue</CardDescription>
      </CardHeader>
      <CardContent className="grid grid-cols-2 gap-4">
        {roles.map((role) => (
          <Button
            key={role.value}
            variant="outline"
            className="h-auto flex-col items-start p-4"
          >
            <span className="font-semibold">{role.label}</span>
            <span className="text-xs text-muted-foreground">{role.description}</span>
          </Button>
        ))}
      </CardContent>
    </Card>
  )
}

