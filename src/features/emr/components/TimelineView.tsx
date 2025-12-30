import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { formatDateTime } from '@/lib/utils'
import { EMRTimelineItem } from '@/types/medical'
import { FileText, FlaskConical, Pill, Activity, Calendar } from 'lucide-react'

const mockTimelineItems: EMRTimelineItem[] = [
  {
    id: '1',
    type: 'consultation',
    title: 'Consultation with Dr. Smith',
    description: 'General checkup - Patient reports fever and cough',
    date: new Date(),
    provider: 'Dr. Smith',
  },
  {
    id: '2',
    type: 'lab',
    title: 'Complete Blood Count',
    description: 'Results: Normal',
    date: new Date(Date.now() - 86400000),
    provider: 'Lab Technician',
  },
  {
    id: '3',
    type: 'prescription',
    title: 'Prescription',
    description: 'Paracetamol 500mg, Amoxicillin 250mg',
    date: new Date(Date.now() - 172800000),
    provider: 'Dr. Smith',
  },
]

const typeIcons = {
  consultation: FileText,
  lab: FlaskConical,
  radiology: Activity,
  prescription: Pill,
  vital: Activity,
  admission: Calendar,
  discharge: Calendar,
}

const typeColors = {
  consultation: 'bg-blue-100 text-blue-800',
  lab: 'bg-green-100 text-green-800',
  radiology: 'bg-purple-100 text-purple-800',
  prescription: 'bg-orange-100 text-orange-800',
  vital: 'bg-pink-100 text-pink-800',
  admission: 'bg-indigo-100 text-indigo-800',
  discharge: 'bg-gray-100 text-gray-800',
}

export function TimelineView() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>EMR Timeline</CardTitle>
        <CardDescription>Chronological medical records</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {mockTimelineItems.map((item, index) => {
            const Icon = typeIcons[item.type]
            return (
              <div key={item.id} className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div className={`p-2 rounded-full ${typeColors[item.type]}`}>
                    <Icon className="h-4 w-4" />
                  </div>
                  {index < mockTimelineItems.length - 1 && (
                    <div className="w-0.5 h-full bg-border mt-2" />
                  )}
                </div>
                <div className="flex-1 pb-4">
                  <div className="flex items-center justify-between mb-1">
                    <div className="font-medium">{item.title}</div>
                    <div className="text-xs text-muted-foreground">{formatDateTime(item.date)}</div>
                  </div>
                  <p className="text-sm text-muted-foreground mb-2">{item.description}</p>
                  {item.provider && (
                    <Badge variant="outline" className="text-xs">
                      {item.provider}
                    </Badge>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}

