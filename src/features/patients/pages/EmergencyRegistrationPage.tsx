import { EmergencyRegistration } from '../components/EmergencyRegistration'

export function EmergencyRegistrationPage() {
  return (
    <div className="space-y-4 sm:space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold">Emergency Registration</h1>
        <p className="text-sm sm:text-base text-muted-foreground">Minimal registration for critical cases</p>
      </div>
      <EmergencyRegistration />
    </div>
  )
}

