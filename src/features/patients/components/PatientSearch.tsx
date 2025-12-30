import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { patientService } from '@/services/mock/patientService'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { usePatientStore } from '@/store/patientStore'
import { useNavigate } from 'react-router-dom'
import { Search, User, Phone, Hash } from 'lucide-react'
import { useDebounce } from '@/hooks/useDebounce'
import { Patient } from '@/types/patient'

interface PatientSearchProps {
  onPatientSelect?: (patient: Patient) => void
  showRecent?: boolean
}

export function PatientSearch({ onPatientSelect, showRecent = true }: PatientSearchProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [searchType, setSearchType] = useState<'all' | 'name' | 'uhd' | 'mobile'>('all')
  const debouncedQuery = useDebounce(searchQuery, 300)
  const navigate = useNavigate()
  const { setCurrentPatient, addToRecent, recentPatients } = usePatientStore()

  const { data: patients = [], isLoading } = useQuery({
    queryKey: ['patients', 'search', debouncedQuery, searchType],
    queryFn: () => {
      if (!debouncedQuery) return Promise.resolve([])
      return patientService.search(debouncedQuery)
    },
    enabled: debouncedQuery.length >= 2,
  })

  const handlePatientSelect = (patient: Patient) => {
    setCurrentPatient(patient)
    addToRecent(patient)
    if (onPatientSelect) {
      onPatientSelect(patient)
    } else {
      navigate(`/patients/${patient.id}`)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Search className="h-5 w-5" />
          Patient Search
        </CardTitle>
        <CardDescription>Search by name, UHD, or mobile number</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label>Search Type</Label>
          <div className="flex gap-2">
            <Button
              variant={searchType === 'all' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSearchType('all')}
            >
              All
            </Button>
            <Button
              variant={searchType === 'name' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSearchType('name')}
            >
              Name
            </Button>
            <Button
              variant={searchType === 'uhd' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSearchType('uhd')}
            >
              UHD
            </Button>
            <Button
              variant={searchType === 'mobile' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSearchType('mobile')}
            >
              Mobile
            </Button>
          </div>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder={
              searchType === 'name'
                ? 'Enter patient name...'
                : searchType === 'uhd'
                ? 'Enter UHD...'
                : searchType === 'mobile'
                ? 'Enter mobile number...'
                : 'Search by name, UHD, or mobile...'
            }
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        {showRecent && recentPatients.length > 0 && !searchQuery && (
          <div>
            <Label className="mb-2 block">Recent Patients</Label>
            <div className="space-y-2">
              {recentPatients.slice(0, 5).map((patient) => (
                <div
                  key={patient.id}
                  className="flex items-center justify-between p-3 border rounded-lg hover:bg-accent cursor-pointer"
                  onClick={() => handlePatientSelect(patient)}
                >
                  <div className="flex items-center gap-3">
                    <User className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <div className="font-medium">{patient.personalDetails.fullName}</div>
                      <div className="text-xs text-muted-foreground">
                        UHD: {patient.uhd} • {patient.contact.mobile}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {searchQuery && (
          <div>
            {isLoading ? (
              <div className="text-center py-4 text-sm text-muted-foreground">Searching...</div>
            ) : patients.length > 0 ? (
              <div className="space-y-2">
                <Label>Search Results ({patients.length})</Label>
                {patients.slice(0, 10).map((patient) => (
                  <div
                    key={patient.id}
                    className="flex items-center justify-between p-3 border rounded-lg hover:bg-accent cursor-pointer"
                    onClick={() => handlePatientSelect(patient)}
                  >
                    <div className="flex items-center gap-3 flex-1">
                      <User className="h-4 w-4 text-muted-foreground" />
                      <div className="flex-1">
                        <div className="font-medium">{patient.personalDetails.fullName}</div>
                        <div className="text-xs text-muted-foreground flex items-center gap-4 mt-1">
                          <span className="flex items-center gap-1">
                            <Hash className="h-3 w-3" />
                            {patient.uhd}
                          </span>
                          <span className="flex items-center gap-1">
                            <Phone className="h-3 w-3" />
                            {patient.contact.mobile}
                          </span>
                          <span>Age: {patient.personalDetails.age}</span>
                        </div>
                      </div>
                    </div>
                    <Badge variant="outline">{patient.personalDetails.gender}</Badge>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-4 text-sm text-muted-foreground">
                No patients found
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

