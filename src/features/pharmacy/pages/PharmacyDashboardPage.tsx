import { DispensingInterface } from '../components/DispensingInterface'

export function PharmacyDashboardPage() {
  return (
    <div className="space-y-4 sm:space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold">Pharmacy</h1>
        <p className="text-sm sm:text-base text-muted-foreground">Prescription dispensing and inventory</p>
      </div>
      <DispensingInterface />
    </div>
  )
}

