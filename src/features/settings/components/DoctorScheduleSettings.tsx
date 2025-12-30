import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { CalendarClock, Save } from 'lucide-react'
import { toast } from 'sonner' // Assuming sonner is used, or alert

interface DaySchedule {
    day: string
    isActive: boolean
    startTime: string
    endTime: string
}

const DEFAULT_SCHEDULE: DaySchedule[] = [
    { day: 'Monday', isActive: true, startTime: '09:00', endTime: '17:00' },
    { day: 'Tuesday', isActive: true, startTime: '09:00', endTime: '17:00' },
    { day: 'Wednesday', isActive: true, startTime: '09:00', endTime: '17:00' },
    { day: 'Thursday', isActive: true, startTime: '09:00', endTime: '17:00' },
    { day: 'Friday', isActive: true, startTime: '09:00', endTime: '17:00' },
    { day: 'Saturday', isActive: true, startTime: '09:00', endTime: '13:00' },
    { day: 'Sunday', isActive: false, startTime: '00:00', endTime: '00:00' },
]

export function DoctorScheduleSettings() {
    const [schedule, setSchedule] = useState<DaySchedule[]>(DEFAULT_SCHEDULE)

    const handleDayChange = (index: number, field: keyof DaySchedule, value: any) => {
        const newSchedule = [...schedule]
        newSchedule[index] = { ...newSchedule[index], [field]: value }
        setSchedule(newSchedule)
    }

    const handleSave = () => {
        // Mock save
        console.log('Saving schedule:', schedule)
        alert('Availability schedule updated successfully!')
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <CalendarClock className="h-5 w-5" />
                    My Weekly Schedule
                </CardTitle>
                <CardDescription>
                    Set your standard availability for appointments. Receptionists will see these slots.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="space-y-4">
                    {schedule.map((day, index) => (
                        <div key={day.day} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-3 rounded-lg border bg-slate-50/50">
                            <div className="flex items-center gap-4 min-w-[140px]">
                                <Switch
                                    checked={day.isActive}
                                    onCheckedChange={(checked) => handleDayChange(index, 'isActive', checked)}
                                />
                                <Label className={day.isActive ? 'font-medium' : 'text-muted-foreground'}>
                                    {day.day}
                                </Label>
                            </div>

                            {day.isActive ? (
                                <div className="flex items-center gap-3 flex-1">
                                    <Input
                                        type="time"
                                        value={day.startTime}
                                        onChange={(e) => handleDayChange(index, 'startTime', e.target.value)}
                                        className="w-32"
                                    />
                                    <span className="text-muted-foreground">-</span>
                                    <Input
                                        type="time"
                                        value={day.endTime}
                                        onChange={(e) => handleDayChange(index, 'endTime', e.target.value)}
                                        className="w-32"
                                    />
                                </div>
                            ) : (
                                <div className="flex-1 text-sm text-muted-foreground italic pl-2">
                                    Not Available
                                </div>
                            )}
                        </div>
                    ))}
                </div>

                <div className="flex justify-end pt-4 border-t">
                    <Button onClick={handleSave} className="bg-blue-600 hover:bg-blue-700">
                        <Save className="mr-2 h-4 w-4" /> Save Schedule
                    </Button>
                </div>
            </CardContent>
        </Card>
    )
}
