import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { patientService } from '@/services/mock/patientService'
import { useDebounce } from '@/hooks/useDebounce'
import { Patient } from '@/types/patient'

export function usePatientSearch() {
  const [searchQuery, setSearchQuery] = useState('')
  const debouncedQuery = useDebounce(searchQuery, 300)

  const { data: patients = [], isLoading, error } = useQuery({
    queryKey: ['patients', 'search', debouncedQuery],
    queryFn: () => {
      if (!debouncedQuery || debouncedQuery.length < 2) {
        return Promise.resolve([])
      }
      return patientService.search(debouncedQuery)
    },
    enabled: debouncedQuery.length >= 2,
  })

  return {
    searchQuery,
    setSearchQuery,
    patients,
    isLoading,
    error,
    hasResults: patients.length > 0,
  }
}

