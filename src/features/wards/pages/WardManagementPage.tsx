import { BedLayout } from '../components/BedLayout'

export function WardManagementPage() {
  return (
    <div className="space-y-4 sm:space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold">Ward Management</h1>
        <p className="text-sm sm:text-base text-muted-foreground">Bed allocation and ward management</p>
      </div>
      <BedLayout />
    </div>
  )
}

