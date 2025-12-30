import { useState, useEffect, useRef } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { User, UserRole } from '@/types/user'
import { PERMISSION_MATRIX } from '@/lib/utils/permissionMatrix'
import { usePermissions } from '@/hooks/usePermissions'
import { useAuthStore } from '@/store/authStore'
import toast from 'react-hot-toast'
import { ChevronDown, ChevronUp, X } from 'lucide-react'

interface StaffFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  staffMember?: User | null
  onSave: (staffData: Partial<User>) => void
}

// Mock hospitals for Super Admin
const mockHospitals = [
  { id: 'hosp-1', name: 'City General Hospital' },
  { id: 'hosp-2', name: 'Metro Medical Center' },
  { id: 'hosp-3', name: 'Regional Health Care' },
  { id: 'hosp-4', name: 'Community Hospital' },
  { id: 'hosp-5', name: 'Sunrise Medical' },
]

// Departments by role (curated to mirror real hospital org structure)
const getDepartmentsByRole = (role: UserRole): string[] => {
  switch (role) {
    case 'doctor':
      return [
        'General Medicine',
        'General Surgery',
        'Pediatrics',
        'Obstetrics & Gynecology',
        'Cardiology',
        'Neurology',
        'Orthopedics',
        'ENT',
        'Ophthalmology',
        'Dermatology',
        'Psychiatry',
        'Oncology',
        'Nephrology',
        'Gastroenterology',
        'Pulmonology',
        'Endocrinology',
        'Radiology',
        'Anesthesiology',
        'Emergency Medicine',
      ]
    case 'nurse':
      return [
        'OPD',
        'Inpatient Ward',
        'ICU',
        'NICU',
        'PICU',
        'OT / OR',
        'Emergency',
        'Dialysis',
        'Cath Lab',
        'Labor & Delivery',
        'Pediatrics Ward',
      ]
    case 'receptionist':
      return [
        'Front Desk',
        'Emergency Desk',
        'Billing Desk',
        'Admissions',
        'Appointments',
      ]
    case 'pharmacist':
      return [
        'Outpatient Pharmacy',
        'Inpatient Pharmacy',
        'Clinical Pharmacy',
        'Inventory & Procurement',
        'Sterile / IV Compounding',
      ]
    case 'lab-technician':
      return [
        'Sample Collection',
        'Hematology',
        'Clinical Pathology',
        'Biochemistry',
        'Microbiology',
        'Molecular Diagnostics',
        'Histopathology',
        'Blood Bank',
      ]
    case 'hospital-admin':
      return ['Administration']
    default:
      return []
  }
}

// Specializations by role (shown in dropdown when available)
const getSpecializationsByRole = (role: UserRole): string[] => {
  switch (role) {
    case 'doctor':
      return [
        'General Physician',
        'General Surgeon',
        'Pediatrician',
        'Obstetrician / Gynecologist',
        'Cardiologist',
        'Neurologist',
        'Orthopedic Surgeon',
        'ENT Specialist',
        'Ophthalmologist',
        'Dermatologist',
        'Psychiatrist',
        'Oncologist',
        'Nephrologist',
        'Gastroenterologist',
        'Pulmonologist',
        'Endocrinologist',
        'Radiologist',
        'Anesthesiologist',
        'Emergency Medicine Specialist',
      ]
    case 'nurse':
      return [
        'OPD Nurse',
        'Ward Nurse',
        'ICU Nurse',
        'NICU Nurse',
        'PICU Nurse',
        'OT / OR Nurse',
        'Emergency Nurse',
        'Dialysis Nurse',
        'Cath Lab Nurse',
        'Labor & Delivery Nurse',
        'Pediatric Nurse',
      ]
    case 'pharmacist':
      return [
        'Outpatient Pharmacist',
        'Inpatient Pharmacist',
        'Clinical Pharmacist',
        'Inventory Pharmacist',
        'Compounding Pharmacist',
      ]
    case 'lab-technician':
      return [
        'Sample Collection Tech',
        'Hematology Tech',
        'Clinical Pathology Tech',
        'Biochemistry Tech',
        'Microbiology Tech',
        'Molecular Diagnostics Tech',
        'Histopathology Tech',
        'Blood Bank Tech',
      ]
    case 'receptionist':
      return [
        'Front Desk',
        'Emergency Reception',
        'Billing / Accounts Desk',
        'Admission Desk',
        'OPD Desk',
        'Call Center / Telephony',
      ]
    default:
      return []
  }
}

// Roles that require hospital assignment (not super-admin)
const rolesRequiringHospital: UserRole[] = [
  'hospital-admin',
  'doctor',
  'nurse',
  'receptionist',
  'pharmacist',
  'lab-technician',
]

// Roles that require department
const rolesRequiringDepartment: UserRole[] = [
  'doctor',
  'nurse',
  'receptionist',
  'pharmacist',
  'lab-technician',
]

export function StaffFormDialog({ open, onOpenChange, staffMember, onSave }: StaffFormDialogProps) {
  const { role: currentUserRole } = usePermissions()
  const currentUser = useAuthStore((state) => state.user)
  const isSuperAdmin = currentUserRole === 'super-admin'
  const isEditMode = !!staffMember

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    mobile: '',
    role: '' as UserRole | '',
    hospitalId: '',
    departments: [] as string[], // Changed to array for multi-select
    designation: '',
    specializations: [] as string[], // Changed to array for multi-select
    mfaEnabled: false,
    shift: '' as 'Day' | 'Night' | 'Rotating' | '',
    shiftStartTime: '',
    shiftEndTime: '',
    password: '', // New field for other roles
  })

  const [errors, setErrors] = useState<Record<string, string>>({})
  const [showDepartmentDropdown, setShowDepartmentDropdown] = useState(false)
  const [showSpecializationDropdown, setShowSpecializationDropdown] = useState(false)
  const departmentDropdownRef = useRef<HTMLDivElement>(null)
  const specializationDropdownRef = useRef<HTMLDivElement>(null)

  // Initialize form when dialog opens or staffMember changes
  useEffect(() => {
    if (open) {
      if (isEditMode && staffMember) {
        // Handle both string and array formats for backward compatibility
        const departments = Array.isArray(staffMember.departments) 
          ? staffMember.departments 
          : staffMember.department 
            ? (typeof staffMember.department === 'string' ? [staffMember.department] : staffMember.department)
            : []
        
        const specializations = Array.isArray(staffMember.specializations)
          ? staffMember.specializations
          : staffMember.specialization
            ? (typeof staffMember.specialization === 'string' ? [staffMember.specialization] : staffMember.specialization)
            : []

        setFormData({
          name: staffMember.name || '',
          email: staffMember.email || '',
          mobile: staffMember.mobile || '',
          role: staffMember.role || '',
          hospitalId: staffMember.hospitalId || '',
          departments,
          designation: staffMember.designation || '',
          specializations,
          mfaEnabled: staffMember.mfaEnabled || false,
          shift: staffMember.shift || '',
          shiftStartTime: staffMember.shiftTiming?.start || '',
          shiftEndTime: staffMember.shiftTiming?.end || '',
          password: '', // Password not shown on edit
        })
      } else {
        // Reset form for new staff
        setFormData({
          name: '',
          email: '',
          mobile: '',
          role: '' as UserRole | '',
          hospitalId: isSuperAdmin ? '' : (currentUser?.hospitalId || ''),
          departments: [],
          designation: '',
          specializations: [],
          mfaEnabled: false,
          shift: '' as any,
          shiftStartTime: '',
          shiftEndTime: '',
          password: '',
        })
      }
      setErrors({})
      setShowDepartmentDropdown(false)
      setShowSpecializationDropdown(false)
    }
  }, [open, isEditMode, staffMember, isSuperAdmin, currentUser?.hospitalId])

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        departmentDropdownRef.current &&
        !departmentDropdownRef.current.contains(event.target as Node)
      ) {
        setShowDepartmentDropdown(false)
      }
      if (
        specializationDropdownRef.current &&
        !specializationDropdownRef.current.contains(event.target as Node)
      ) {
        setShowSpecializationDropdown(false)
      }
    }

    if (showDepartmentDropdown || showSpecializationDropdown) {
      document.addEventListener('mousedown', handleClickOutside)
      return () => {
        document.removeEventListener('mousedown', handleClickOutside)
      }
    }
  }, [showDepartmentDropdown, showSpecializationDropdown])

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {}

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required'
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Invalid email format'
    }

    if (!formData.role) {
      newErrors.role = 'Role is required'
    }

    if (rolesRequiringHospital.includes(formData.role as UserRole) && !formData.hospitalId) {
      newErrors.hospitalId = 'Hospital is required for this role'
    }

    if (rolesRequiringDepartment.includes(formData.role as UserRole) && formData.departments.length === 0) {
      newErrors.departments = 'At least one department is required for this role'
    }

    if (formData.role === 'doctor' && formData.specializations.length === 0) {
      newErrors.specializations = 'At least one specialization is required for doctors'
    }

    if (formData.role === 'hospital-admin' && !formData.mobile) {
      newErrors.mobile = 'Mobile number is required for OTP login'
    }

    if (formData.role && formData.role !== 'hospital-admin' && !isEditMode && !formData.password) {
      newErrors.password = 'Initial password is required'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) {
      toast.error('Please fix the errors in the form')
      return
    }

    // Generate employee ID if creating new staff
    let employeeId = staffMember?.employeeId
    if (!isEditMode && formData.role) {
      const rolePrefix: Record<string, string> = {
        'super-admin': 'SA',
        'hospital-admin': 'HA',
        'doctor': 'DOC',
        'nurse': 'NUR',
        'receptionist': 'REC',
        'pharmacist': 'PHA',
        'lab-technician': 'LAB',
      }
      const prefix = rolePrefix[formData.role] || 'EMP'
      // Generate a random number for demo (in real app, this would come from backend)
      const randomNum = Math.floor(Math.random() * 9999) + 1
      employeeId = `${prefix}${String(randomNum).padStart(4, '0')}`
    }

    const staffData: Partial<User> = {
      ...(isEditMode && staffMember ? { id: staffMember.id } : {}),
      name: formData.name.trim(),
      email: formData.email.trim().toLowerCase(),
      mobile: formData.mobile.trim() || undefined,
      role: formData.role as UserRole,
      hospitalId: rolesRequiringHospital.includes(formData.role as UserRole) ? formData.hospitalId : undefined,
      // Support both single and multiple departments for backward compatibility
      departments: rolesRequiringDepartment.includes(formData.role as UserRole) && formData.departments.length > 0 
        ? formData.departments 
        : undefined,
      department: formData.departments.length > 0 ? formData.departments[0] : undefined, // First department for backward compatibility
      departmentId: formData.departments.length > 0 
        ? `dept-${formData.departments[0].toLowerCase().replace(/\s+/g, '-')}` 
        : undefined,
      designation: formData.designation.trim() || undefined,
      // Support both single and multiple specializations
      specializations: formData.specializations.length > 0 ? formData.specializations : undefined,
      specialization: formData.specializations.length > 0 
        ? (formData.specializations.length === 1 ? formData.specializations[0] : formData.specializations) 
        : undefined, // For backward compatibility
      permissions: PERMISSION_MATRIX[formData.role as UserRole] || [],
      mfaEnabled: formData.mfaEnabled,
      employeeId,
      shift: formData.shift as any,
      shiftTiming: (formData.shiftStartTime && formData.shiftEndTime) ? {
        start: formData.shiftStartTime,
        end: formData.shiftEndTime
      } : undefined,
    }

    onSave(staffData)
    onOpenChange(false)
  }

  const availableRoles: UserRole[] = isSuperAdmin
    ? ['hospital-admin', 'doctor', 'nurse', 'receptionist', 'pharmacist', 'lab-technician']
    : ['doctor', 'nurse', 'receptionist', 'pharmacist', 'lab-technician']

  const departments = formData.role ? getDepartmentsByRole(formData.role as UserRole) : []
  const specializations = formData.role ? getSpecializationsByRole(formData.role as UserRole) : []

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEditMode ? 'Edit Staff Member' : 'Add Staff Member'}</DialogTitle>
          <DialogDescription>
            {isEditMode
              ? 'Update staff member information'
              : isSuperAdmin
                ? 'Add a new staff member to any hospital'
                : 'Add a new staff member to your hospital'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">
                Full Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Enter full name"
                className={errors.name ? 'border-destructive' : ''}
              />
              {errors.name && <p className="text-sm text-destructive">{errors.name}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">
                Email <span className="text-destructive">*</span>
              </Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="email@example.com"
                className={errors.email ? 'border-destructive' : ''}
                disabled={isEditMode}
              />
              {errors.email && <p className="text-sm text-destructive">{errors.email}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="mobile">
                Mobile Number {formData.role === 'hospital-admin' && <span className="text-destructive">*</span>}
              </Label>
              <Input
                id="mobile"
                type="tel"
                value={formData.mobile}
                onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                placeholder="10-digit mobile number"
                className={errors.mobile ? 'border-destructive' : ''}
              />
              {formData.role === 'hospital-admin' && (
                <p className="text-[10px] text-blue-600 font-medium">OTP-based login will be enforced for this role.</p>
              )}
              {errors.mobile && <p className="text-sm text-destructive">{errors.mobile}</p>}
            </div>

            {!isEditMode && formData.role && formData.role !== 'hospital-admin' && (
              <div className="space-y-2">
                <Label htmlFor="password">
                  Initial Password <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="password"
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder="Set login password"
                  className={errors.password ? 'border-destructive' : ''}
                />
                {errors.password && <p className="text-sm text-destructive">{errors.password}</p>}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="role">
                Role <span className="text-destructive">*</span>
              </Label>
              <Select
                value={formData.role}
                onValueChange={(value) => {
                  setFormData({
                    ...formData,
                    role: value as UserRole,
                    departments: [], // Reset departments when role changes
                    specializations: [], // Reset specializations when role changes
                  })
                  setErrors({ ...errors, role: '', departments: '', specializations: '' })
                }}
              >
                <SelectTrigger id="role" className={errors.role ? 'border-destructive' : ''}>
                  <SelectValue placeholder="Select role" />
                </SelectTrigger>
                <SelectContent>
                  {availableRoles.map((role) => (
                    <SelectItem key={role} value={role}>
                      {role.charAt(0).toUpperCase() + role.slice(1).replace('-', ' ')}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.role && <p className="text-sm text-destructive">{errors.role}</p>}
            </div>

            {isSuperAdmin && rolesRequiringHospital.includes(formData.role as UserRole) && (
              <div className="space-y-2">
                <Label htmlFor="hospitalId">
                  Hospital <span className="text-destructive">*</span>
                </Label>
                <Select
                  value={formData.hospitalId}
                  onValueChange={(value) => {
                    setFormData({ ...formData, hospitalId: value })
                    setErrors({ ...errors, hospitalId: '' })
                  }}
                >
                  <SelectTrigger id="hospitalId" className={errors.hospitalId ? 'border-destructive' : ''}>
                    <SelectValue placeholder="Select hospital" />
                  </SelectTrigger>
                  <SelectContent>
                    {mockHospitals.map((hospital) => (
                      <SelectItem key={hospital.id} value={hospital.id}>
                        {hospital.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.hospitalId && <p className="text-sm text-destructive">{errors.hospitalId}</p>}
              </div>
            )}

            {rolesRequiringDepartment.includes(formData.role as UserRole) && departments.length > 0 && (
              <div className="space-y-2 relative" ref={departmentDropdownRef}>
                <Label htmlFor="department">
                  Department(s) <span className="text-destructive">*</span>
                  <span className="text-xs text-muted-foreground ml-2">(Select one or more)</span>
                </Label>
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setShowDepartmentDropdown(!showDepartmentDropdown)}
                    className={`w-full flex items-center justify-between px-3 py-2 text-sm border rounded-md bg-background ${
                      errors.departments ? 'border-destructive' : 'border-input'
                    }`}
                  >
                    <span className={formData.departments.length === 0 ? 'text-muted-foreground' : ''}>
                      {formData.departments.length === 0
                        ? 'Select department(s)'
                        : formData.departments.length === 1
                        ? formData.departments[0]
                        : `${formData.departments.length} departments selected`}
                    </span>
                    {showDepartmentDropdown ? (
                      <ChevronUp className="h-4 w-4 text-muted-foreground" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-muted-foreground" />
                    )}
                  </button>
                  {showDepartmentDropdown && (
                    <div className="absolute z-50 w-full mt-1 border rounded-md bg-background shadow-lg max-h-60 overflow-y-auto">
                      <div className="p-2 space-y-2">
                        {departments.map((dept) => (
                          <label
                            key={dept}
                            className="flex items-center space-x-2 p-2 hover:bg-accent rounded cursor-pointer"
                          >
                            <Checkbox
                              checked={formData.departments.includes(dept)}
                              onCheckedChange={(checked) => {
                                if (checked) {
                                  setFormData({
                                    ...formData,
                                    departments: [...formData.departments, dept],
                                  })
                                } else {
                                  setFormData({
                                    ...formData,
                                    departments: formData.departments.filter((d) => d !== dept),
                                  })
                                }
                                setErrors({ ...errors, departments: '' })
                              }}
                            />
                            <span className="text-sm">{dept}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                {formData.departments.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {formData.departments.map((dept) => (
                      <span
                        key={dept}
                        className="inline-flex items-center gap-1 px-2 py-1 text-xs bg-primary/10 text-primary rounded-md"
                      >
                        {dept}
                        <button
                          type="button"
                          onClick={() => {
                            setFormData({
                              ...formData,
                              departments: formData.departments.filter((d) => d !== dept),
                            })
                          }}
                          className="hover:text-destructive"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
                {errors.departments && <p className="text-sm text-destructive">{errors.departments}</p>}
              </div>
            )}

            {specializations.length > 0 && (
              <div className="space-y-2 relative" ref={specializationDropdownRef}>
                <Label htmlFor="specialization">
                  Specialization(s) {formData.role === 'doctor' && <span className="text-destructive">*</span>}
                  <span className="text-xs text-muted-foreground ml-2">(Select one or more)</span>
                </Label>
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setShowSpecializationDropdown(!showSpecializationDropdown)}
                    className={`w-full flex items-center justify-between px-3 py-2 text-sm border rounded-md bg-background ${
                      errors.specializations ? 'border-destructive' : 'border-input'
                    }`}
                  >
                    <span className={formData.specializations.length === 0 ? 'text-muted-foreground' : ''}>
                      {formData.specializations.length === 0
                        ? 'Select specialization(s)'
                        : formData.specializations.length === 1
                        ? formData.specializations[0]
                        : `${formData.specializations.length} specializations selected`}
                    </span>
                    {showSpecializationDropdown ? (
                      <ChevronUp className="h-4 w-4 text-muted-foreground" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-muted-foreground" />
                    )}
                  </button>
                  {showSpecializationDropdown && (
                    <div className="absolute z-50 w-full mt-1 border rounded-md bg-background shadow-lg max-h-60 overflow-y-auto">
                      <div className="p-2 space-y-2">
                        {specializations.map((spec) => (
                          <label
                            key={spec}
                            className="flex items-center space-x-2 p-2 hover:bg-accent rounded cursor-pointer"
                          >
                            <Checkbox
                              checked={formData.specializations.includes(spec)}
                              onCheckedChange={(checked) => {
                                if (checked) {
                                  const newSpecializations = [...formData.specializations, spec]
                                  setFormData({
                                    ...formData,
                                    specializations: newSpecializations,
                                    // For doctors, auto-add corresponding department if not already selected
                                    departments:
                                      formData.role === 'doctor' && !formData.departments.includes(spec)
                                        ? [...formData.departments, spec]
                                        : formData.departments,
                                  })
                                } else {
                                  setFormData({
                                    ...formData,
                                    specializations: formData.specializations.filter((s) => s !== spec),
                                  })
                                }
                                setErrors({ ...errors, specializations: '' })
                              }}
                            />
                            <span className="text-sm">{spec}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                {formData.specializations.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {formData.specializations.map((spec) => (
                      <span
                        key={spec}
                        className="inline-flex items-center gap-1 px-2 py-1 text-xs bg-primary/10 text-primary rounded-md"
                      >
                        {spec}
                        <button
                          type="button"
                          onClick={() => {
                            setFormData({
                              ...formData,
                              specializations: formData.specializations.filter((s) => s !== spec),
                            })
                          }}
                          className="hover:text-destructive"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
                {errors.specializations && <p className="text-sm text-destructive">{errors.specializations}</p>}
              </div>
            )}

            {/* Shift Configuration */}
            <div className="space-y-2">
              <Label htmlFor="shift">Shift</Label>
              <Select
                value={formData.shift}
                onValueChange={(value) => setFormData({ ...formData, shift: value as any })}
              >
                <SelectTrigger id="shift">
                  <SelectValue placeholder="Select shift type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Day">Day Shift</SelectItem>
                  <SelectItem value="Night">Night Shift</SelectItem>
                  <SelectItem value="Rotating">Rotating Shift</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {formData.shift && (
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-2">
                  <Label htmlFor="startTime">Start Time</Label>
                  <Input
                    id="startTime"
                    type="time"
                    value={formData.shiftStartTime}
                    onChange={(e) => setFormData({ ...formData, shiftStartTime: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="endTime">End Time</Label>
                  <Input
                    id="endTime"
                    type="time"
                    value={formData.shiftEndTime}
                    onChange={(e) => setFormData({ ...formData, shiftEndTime: e.target.value })}
                  />
                </div>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="designation">Designation</Label>
              <Input
                id="designation"
                value={formData.designation}
                onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                placeholder="e.g., Senior Consultant, Staff Nurse"
              />
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">{isEditMode ? 'Update Staff' : 'Add Staff'}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

