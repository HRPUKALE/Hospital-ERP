import { useQuery } from '@tanstack/react-query'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Bed as BedIcon, Plus } from 'lucide-react'
import { cn } from '@/lib/utils'
import { getMockBeds, getMockWards, addBed } from '@/services/mock/wardService'
import type { Bed } from '@/services/mock/wardService'
import { Button } from '@/components/ui/button'
import { BedFormDialog } from './BedFormDialog'
import { useState } from 'react'
import { toast } from 'react-hot-toast'
import { useQueryClient } from '@tanstack/react-query'

const getBedsData = async () => {
  await new Promise(resolve => setTimeout(resolve, 300))
  return getMockBeds()
}

const getWardsData = async () => {
  await new Promise(resolve => setTimeout(resolve, 300))
  return getMockWards()
}

const statusColors: Record<string, string> = {
  available: 'bg-green-100 border-green-300 text-green-800 dark:bg-green-900 dark:text-green-200',
  occupied: 'bg-red-100 border-red-300 text-red-800 dark:bg-red-900 dark:text-red-200',
  cleaning: 'bg-blue-100 border-blue-300 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
  reserved: 'bg-yellow-100 border-yellow-300 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
  maintenance: 'bg-gray-100 border-gray-300 text-gray-800 dark:bg-gray-900 dark:text-gray-200',
}

const statusLabels: Record<string, string> = {
  available: 'Available',
  occupied: 'Occupied',
  cleaning: 'Cleaning',
  reserved: 'Reserved',
  maintenance: 'Maintenance',
}

export function BedLayout() {
  const queryClient = useQueryClient()
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedWard, setSelectedWard] = useState<{ id: string; name: string } | null>(null)

  const { data: beds = [], isLoading: bedsLoading } = useQuery({
    queryKey: ['beds'],
    queryFn: getBedsData,
  })

  const { data: wards = [], isLoading: wardsLoading } = useQuery({
    queryKey: ['wards'],
    queryFn: getWardsData,
  })

  const handleAddBed = (bedData: Partial<Bed>) => {
    addBed(bedData)
    queryClient.invalidateQueries({ queryKey: ['beds'] })
    queryClient.invalidateQueries({ queryKey: ['wards'] })
    toast.success('Bed added successfully')
    setIsDialogOpen(false)
  }

  if (bedsLoading || wardsLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-12 space-y-4">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        <div className="text-muted-foreground animate-pulse">Synchronizing Ward Data...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {wards.map((ward) => {
        const wardBeds = beds.filter(bed => bed.wardId === ward.id)
        const available = wardBeds.filter(b => b.status === 'available').length
        const occupied = wardBeds.filter(b => b.status === 'occupied').length
        const total = wardBeds.length

        return (
          <Card key={ward.id}>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span>{ward.name}</span>
                  <Badge variant="outline" className="text-xs">{ward.type}</Badge>
                </div>
                <div className="flex gap-2 items-center">
                  <div className="flex gap-2 text-sm mr-4">
                    <Badge variant="secondary" title="Available">A: {available}</Badge>
                    <Badge variant="secondary" className="bg-red-50 text-red-700" title="Occupied">O: {occupied}</Badge>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-8 gap-1"
                    onClick={() => {
                      setSelectedWard({ id: ward.id, name: ward.name })
                      setIsDialogOpen(true)
                    }}
                  >
                    <Plus className="h-4 w-4" /> Add Bed
                  </Button>
                </div>
              </CardTitle>
              <CardDescription>Bed occupancy: {Math.round((occupied / total) * 100)}%</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-4">
                {wardBeds.map((bed) => (
                  <div
                    key={bed.id}
                    className={cn(
                      'p-4 border-2 rounded-lg cursor-pointer transition-all hover:scale-105',
                      statusColors[bed.status]
                    )}
                    title={`Bed: ${bed.number}\nType: ${bed.bedType}\nRate: ${bed.dailyRate || 'N/A'}/day\nStatus: ${bed.status}\nPatient: ${bed.patientName || 'None'}\nEquipment: ${bed.equipment?.join(', ') || 'Standard'}`}
                  >
                    <div className="flex flex-col items-center text-center">
                      <BedIcon className="h-6 w-6 mb-2" />
                      <div className="font-bold text-sm">{bed.number}</div>
                      <div className="text-xs mt-1">{statusLabels[bed.status]}</div>
                      {bed.bedType && (
                        <div className="text-[10px] mt-1 text-muted-foreground">{bed.bedType}</div>
                      )}

                      {/* Detailed Tooltip Helper using title */}
                      <div className="hidden">
                        Type: {bed.bedType}
                        Rate: {bed.dailyRate}
                        Equipment: {bed.equipment?.join(', ')}
                      </div>

                      {bed.patientName && (
                        <div className="text-xs mt-1 truncate w-full font-medium text-blue-600 dark:text-blue-400">
                          {bed.patientName}
                        </div>
                      )}
                      {bed.bedType && bed.bedType !== 'General' && (
                        <div className="text-xs mt-1 text-muted-foreground">{bed.bedType}</div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )
      })}

      {selectedWard && (
        <BedFormDialog
          open={isDialogOpen}
          onOpenChange={setIsDialogOpen}
          wardId={selectedWard.id}
          wardName={selectedWard.name}
          onSave={handleAddBed}
        />
      )}
    </div>
  )
}

