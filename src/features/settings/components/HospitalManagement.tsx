import { useState, useMemo, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Pagination } from '@/components/ui/pagination'
import { Building2, Plus, Search, Edit, Trash2, Users, Activity, X } from 'lucide-react'
import { useDebounce } from '@/hooks/useDebounce'
import toast from 'react-hot-toast'

const ITEMS_PER_PAGE = 5

interface Hospital {
  id: string
  name: string
  address: string
  city: string
  state: string
  totalBeds: number
  activeUsers: number
  status: 'active' | 'suspended' | 'trial'
  subscriptionPlan: string
  createdAt: Date
}

// Mock hospitals data
const mockHospitals: Hospital[] = [
  {
    id: 'hosp-1',
    name: 'City General Hospital',
    address: '123 Main Street',
    city: 'Mumbai',
    state: 'Maharashtra',
    totalBeds: 200,
    activeUsers: 187,
    status: 'active',
    subscriptionPlan: 'Enterprise',
    createdAt: new Date('2023-01-15'),
  },
  {
    id: 'hosp-2',
    name: 'Metro Medical Center',
    address: '456 Park Avenue',
    city: 'Delhi',
    state: 'Delhi',
    totalBeds: 150,
    activeUsers: 132,
    status: 'active',
    subscriptionPlan: 'Professional',
    createdAt: new Date('2023-03-20'),
  },
  {
    id: 'hosp-3',
    name: 'Regional Health Care',
    address: '789 Health Boulevard',
    city: 'Bangalore',
    state: 'Karnataka',
    totalBeds: 100,
    activeUsers: 89,
    status: 'trial',
    subscriptionPlan: 'Trial',
    createdAt: new Date('2024-01-10'),
  },
  {
    id: 'hosp-4',
    name: 'Community Hospital',
    address: '321 Community Road',
    city: 'Chennai',
    state: 'Tamil Nadu',
    totalBeds: 80,
    activeUsers: 65,
    status: 'active',
    subscriptionPlan: 'Standard',
    createdAt: new Date('2023-06-05'),
  },
  {
    id: 'hosp-5',
    name: 'Sunrise Medical',
    address: '654 Sunrise Lane',
    city: 'Pune',
    state: 'Maharashtra',
    totalBeds: 120,
    activeUsers: 98,
    status: 'suspended',
    subscriptionPlan: 'Standard',
    createdAt: new Date('2023-08-12'),
  },
]

export function HospitalManagement() {
  const [hospitals, setHospitals] = useState<Hospital[]>(mockHospitals)
  const [searchQuery, setSearchQuery] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const debouncedQuery = useDebounce(searchQuery, 300)
  const [showAddForm, setShowAddForm] = useState(false)
  const [editingHospital, setEditingHospital] = useState<Hospital | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    city: '',
    state: '',
    totalBeds: '',
    subscriptionPlan: 'Standard' as 'Trial' | 'Standard' | 'Professional' | 'Enterprise',
  })

  const filteredHospitals = useMemo(() => {
    return hospitals.filter(hospital =>
      hospital.name.toLowerCase().includes(debouncedQuery.toLowerCase()) ||
      hospital.city.toLowerCase().includes(debouncedQuery.toLowerCase()) ||
      hospital.state.toLowerCase().includes(debouncedQuery.toLowerCase())
    )
  }, [hospitals, debouncedQuery])

  // Reset to page 1 when search changes
  useEffect(() => {
    setCurrentPage(1)
  }, [debouncedQuery])

  // Calculate pagination
  const totalPages = Math.ceil(filteredHospitals.length / ITEMS_PER_PAGE)
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE
  const endIndex = startIndex + ITEMS_PER_PAGE
  const paginatedHospitals = filteredHospitals.slice(startIndex, endIndex)

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
      case 'suspended':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
      case 'trial':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const handleEdit = (hospital: Hospital) => {
    setEditingHospital(hospital)
    setFormData({
      name: hospital.name,
      address: hospital.address,
      city: hospital.city,
      state: hospital.state,
      totalBeds: hospital.totalBeds.toString(),
      subscriptionPlan: hospital.subscriptionPlan as 'Trial' | 'Standard' | 'Professional' | 'Enterprise',
    })
    setShowAddForm(true)
  }

  const handleDelete = (hospital: Hospital) => {
    if (confirm(`Are you sure you want to delete ${hospital.name}? This action cannot be undone.`)) {
      setHospitals(hospitals.filter(h => h.id !== hospital.id))
      toast.success(`${hospital.name} deleted successfully`)
    }
  }

  const handleAddHospital = () => {
    setEditingHospital(null)
    setFormData({
      name: '',
      address: '',
      city: '',
      state: '',
      totalBeds: '',
      subscriptionPlan: 'Standard',
    })
    setShowAddForm(true)
  }

  const handleCancelForm = () => {
    setShowAddForm(false)
    setEditingHospital(null)
    setFormData({
      name: '',
      address: '',
      city: '',
      state: '',
      totalBeds: '',
      subscriptionPlan: 'Standard',
    })
  }

  const handleSubmitForm = () => {
    // Validation
    if (!formData.name.trim()) {
      toast.error('Hospital name is required')
      return
    }
    if (!formData.address.trim()) {
      toast.error('Address is required')
      return
    }
    if (!formData.city.trim()) {
      toast.error('City is required')
      return
    }
    if (!formData.state.trim()) {
      toast.error('State is required')
      return
    }
    if (!formData.totalBeds || parseInt(formData.totalBeds) < 1) {
      toast.error('Total beds must be at least 1')
      return
    }

    if (editingHospital) {
      // Update existing hospital
      setHospitals(hospitals.map(h =>
        h.id === editingHospital.id
          ? {
              ...h,
              name: formData.name,
              address: formData.address,
              city: formData.city,
              state: formData.state,
              totalBeds: parseInt(formData.totalBeds),
              subscriptionPlan: formData.subscriptionPlan,
            }
          : h
      ))
      toast.success(`${formData.name} updated successfully`)
    } else {
      // Add new hospital
      const newHospital: Hospital = {
        id: `hosp-${Date.now()}`,
        name: formData.name,
        address: formData.address,
        city: formData.city,
        state: formData.state,
        totalBeds: parseInt(formData.totalBeds),
        activeUsers: 0,
        status: 'trial',
        subscriptionPlan: formData.subscriptionPlan,
        createdAt: new Date(),
      }
      setHospitals([...hospitals, newHospital])
      toast.success(`${formData.name} added successfully`)
    }
    handleCancelForm()
  }

  return (
    <div className="space-y-4">
      {showAddForm && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>
                {editingHospital ? 'Edit Hospital' : 'Add New Hospital'}
              </CardTitle>
              <Button variant="ghost" size="icon" onClick={handleCancelForm}>
                <X className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="hospitalName">Hospital Name *</Label>
              <Input
                id="hospitalName"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Enter hospital name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="hospitalAddress">Address *</Label>
              <Input
                id="hospitalAddress"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                placeholder="Enter address"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="hospitalCity">City *</Label>
                <Input
                  id="hospitalCity"
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  placeholder="Enter city"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="hospitalState">State *</Label>
                <Input
                  id="hospitalState"
                  value={formData.state}
                  onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                  placeholder="Enter state"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="hospitalBeds">Total Beds *</Label>
                <Input
                  id="hospitalBeds"
                  type="number"
                  min="1"
                  value={formData.totalBeds}
                  onChange={(e) => setFormData({ ...formData, totalBeds: e.target.value })}
                  placeholder="Enter total beds"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="subscriptionPlan">Subscription Plan</Label>
                <Select
                  value={formData.subscriptionPlan}
                  onValueChange={(value: 'Trial' | 'Standard' | 'Professional' | 'Enterprise') =>
                    setFormData({ ...formData, subscriptionPlan: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Trial">Trial</SelectItem>
                    <SelectItem value="Standard">Standard</SelectItem>
                    <SelectItem value="Professional">Professional</SelectItem>
                    <SelectItem value="Enterprise">Enterprise</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex gap-2">
              <Button onClick={handleSubmitForm}>
                {editingHospital ? 'Update Hospital' : 'Add Hospital'}
              </Button>
              <Button variant="outline" onClick={handleCancelForm}>
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5" />
                Hospital Management
              </CardTitle>
              <CardDescription>
                Manage all hospitals in the platform
                {filteredHospitals.length > ITEMS_PER_PAGE && ` • Page ${currentPage} of ${totalPages}`}
              </CardDescription>
            </div>
            <Button onClick={handleAddHospital}>
              <Plus className="mr-2 h-4 w-4" />
              Add Hospital
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search hospitals by name, city, or state..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          <div className="space-y-2">
            {filteredHospitals.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No hospitals found
              </div>
            ) : (
              <>
                {paginatedHospitals.map((hospital) => (
                <div
                  key={hospital.id}
                  className="p-4 border rounded-lg hover:bg-accent transition-colors"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-semibold text-lg truncate">{hospital.name}</h3>
                        <Badge className={getStatusColor(hospital.status)}>
                          {hospital.status}
                        </Badge>
                        <Badge variant="outline">{hospital.subscriptionPlan}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">
                        {hospital.address}, {hospital.city}, {hospital.state}
                      </p>
                      <div className="flex flex-wrap gap-4 text-sm">
                        <div className="flex items-center gap-1">
                          <Activity className="h-4 w-4 text-muted-foreground" />
                          <span className="text-muted-foreground">Beds:</span>
                          <span className="font-medium">{hospital.totalBeds}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Users className="h-4 w-4 text-muted-foreground" />
                          <span className="text-muted-foreground">Users:</span>
                          <span className="font-medium">{hospital.activeUsers}</span>
                        </div>
                        <div className="text-muted-foreground">
                          Created: {hospital.createdAt.toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2 flex-shrink-0">
                      <Button variant="outline" size="icon" onClick={() => handleEdit(hospital)}>
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => handleDelete(hospital)}
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
                {totalPages > 1 && (
                  <div className="pt-4 border-t">
                    <Pagination
                      currentPage={currentPage}
                      totalPages={totalPages}
                      onPageChange={setCurrentPage}
                      itemsPerPage={ITEMS_PER_PAGE}
                      totalItems={filteredHospitals.length}
                    />
                  </div>
                )}
              </>
            )}
          </div>

          <div className="text-sm text-muted-foreground text-center pt-2">
            Showing {filteredHospitals.length} of {hospitals.length} hospitals
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

