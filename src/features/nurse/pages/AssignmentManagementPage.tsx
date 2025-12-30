import { ChargeNurseAssignmentManager } from '../components/ChargeNurseAssignmentManager'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { ArrowLeft } from 'lucide-react'

export function AssignmentManagementPage() {
    const navigate = useNavigate()
    return (
        <div className="space-y-6">
            <div className="flex items-center gap-2 mb-4">
                <Button variant="ghost" size="icon" onClick={() => navigate('/charge-nurse/dashboard')}>
                    <ArrowLeft className="h-6 w-6" />
                </Button>
                <div className="flex flex-col">
                    <span className="font-semibold text-lg">Back to Dashboard</span>
                </div>
            </div>
            <ChargeNurseAssignmentManager />
        </div>
    )
}
