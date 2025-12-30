import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { formatDateTime, cn } from '@/lib/utils'
import { EMRTimelineItem } from '@/types/medical'
import { FileText, FlaskConical, Pill, Activity, Calendar, Heart } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'

// Mock EMR timeline service
const getEMRTimeline = async (): Promise<EMRTimelineItem[]> => {
  await new Promise(resolve => setTimeout(resolve, 300))
  return [
    {
      id: '1',
      type: 'consultation',
      title: 'Consultation with Dr. Smith',
      description: 'General checkup - Patient reports fever and cough for 3 days',
      date: new Date(),
      provider: 'Dr. Smith',
      data: {
        diagnosis: ['Acute Upper Respiratory Infection'],
        prescription: ['Paracetamol 500mg'],
      },
    },
    {
      id: '2',
      type: 'lab',
      title: 'Complete Blood Count',
      description: 'Results: WBC: 8.5, RBC: 4.8, Hemoglobin: 14.2 g/dL - All within normal range',
      date: new Date(Date.now() - 86400000),
      provider: 'Lab Technician',
      data: {
        status: 'Normal',
      },
    },
    {
      id: '3',
      type: 'prescription',
      title: 'Prescription',
      description: 'Paracetamol 500mg - Twice daily for 5 days',
      date: new Date(Date.now() - 172800000),
      provider: 'Dr. Smith',
    },
    {
      id: '4',
      type: 'vital',
      title: 'Vital Signs',
      description: 'BP: 120/80, Pulse: 72, Temp: 37.2°C, SpO2: 98%',
      date: new Date(Date.now() - 259200000),
      provider: 'Nurse',
    },
  ]
}

const typeIcons = {
  consultation: FileText,
  lab: FlaskConical,
  radiology: Activity,
  prescription: Pill,
  vital: Heart,
  admission: Calendar,
  discharge: Calendar,
}

const typeColors = {
  consultation: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
  lab: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
  radiology: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
  prescription: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200',
  vital: 'bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-200',
  admission: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200',
  discharge: 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200',
}

interface EMRTimelineProps {
  patientId: string
}

export function EMRTimeline({ patientId }: EMRTimelineProps) {
  const { data: timelineItems = [], isLoading } = useQuery({
    queryKey: ['emr-timeline', patientId],
    queryFn: () => getEMRTimeline(),
    enabled: !!patientId,
  })

  if (isLoading) {
    return (
      <Card>
        <CardContent className="py-8 text-center">
          <div className="text-muted-foreground">Loading EMR timeline...</div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>EMR Timeline</CardTitle>
        <CardDescription>Chronological medical records</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {timelineItems.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No medical records found
            </div>
          ) : (
            timelineItems.map((item, index) => {
              const Icon = typeIcons[item.type]
              return (
                <div key={item.id} className="flex gap-4 group">
                  <div className="flex flex-col items-center">
                    <div className={cn(
                      "p-2.5 rounded-full ring-4 ring-background transition-transform group-hover:scale-110",
                      typeColors[item.type]
                    )}>
                      <Icon className="h-5 w-5" />
                    </div>
                    {index < timelineItems.length - 1 && (
                      <div className="w-0.5 h-full bg-slate-200 dark:bg-slate-800 -mt-1 my-1" />
                    )}
                  </div>
                  <div className="flex-1 pb-8">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-2">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900 dark:text-slate-100">{item.title}</span>
                        <Badge variant="secondary" className="text-[10px] uppercase font-bold tracking-wider">
                          {item.type}
                        </Badge>
                      </div>
                      <div className="flex items-center text-xs text-muted-foreground bg-slate-50 dark:bg-slate-900 px-2 py-1 rounded-full border">
                        <Calendar className="mr-1 h-3 w-3" />
                        {formatDateTime(item.date)}
                      </div>
                    </div>

                    <div className="bg-slate-50/50 dark:bg-slate-900/50 border rounded-xl p-4 shadow-sm">
                      <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-3">
                        {item.description}
                      </p>

                      <div className="flex flex-wrap items-center gap-4 text-xs">
                        {item.provider && (
                          <div className="flex items-center text-slate-500">
                            <span className="font-semibold text-slate-700 dark:text-slate-300 mr-1">Provider:</span>
                            {item.provider}
                          </div>
                        )}

                        {item.data?.status && (
                          <Badge className={cn(
                            "text-[10px]",
                            item.data.status === 'Normal' ? 'bg-green-500' : 'bg-red-500'
                          )}>
                            Result: {item.data.status}
                          </Badge>
                        )}
                      </div>

                      {item.data && (item.data.diagnosis || item.data.prescription) && (
                        <div className="mt-4 pt-3 border-t grid grid-cols-1 md:grid-cols-2 gap-4">
                          {item.data.diagnosis && (
                            <div className="space-y-1">
                              <span className="text-[10px] font-bold uppercase text-slate-400">Diagnosis</span>
                              <div className="flex flex-wrap gap-1">
                                {item.data.diagnosis.map((d: string) => (
                                  <Badge key={d} variant="outline" className="text-[10px] bg-red-50 text-red-700 border-red-100">
                                    {d}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          )}
                          {item.data.prescription && (
                            <div className="space-y-1">
                              <span className="text-[10px] font-bold uppercase text-slate-400">Prescribed</span>
                              <div className="flex flex-wrap gap-1">
                                {item.data.prescription.map((p: string) => (
                                  <Badge key={p} variant="outline" className="text-[10px] bg-blue-50 text-blue-700 border-blue-100">
                                    <Pill className="h-3 w-3 mr-1" /> {p}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </CardContent>
    </Card>
  )
}

