import { PatientAssignmentBoard } from '../components/PatientAssignmentBoard'
import { useAuthStore } from '@/store/authStore'

export function PatientAssignmentPage() {
    const user = useAuthStore((state) => state.user)

    return (
        <div className="space-y-6">
            <PatientAssignmentBoard
                nurseId={user?.id}
                nurseName={user?.name}
            />
        </div>
    )
}
