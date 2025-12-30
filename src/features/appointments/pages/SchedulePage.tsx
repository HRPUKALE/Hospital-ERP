import { useState } from 'react'
import { CalendarView } from '../components/CalendarView'
import { AppointmentForm } from '../components/AppointmentForm'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Calendar, Plus } from 'lucide-react'

export function AppointmentSchedulePage() {
  const [activeTab, setActiveTab] = useState('calendar')

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4">
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl sm:text-3xl font-bold">Appointment Schedule</h1>
          <p className="text-sm sm:text-base text-muted-foreground">Manage appointments</p>
        </div>
        <Button onClick={() => setActiveTab('new')} className="w-full sm:w-auto">
          <Plus className="mr-2 h-4 w-4" />
          <span className="hidden sm:inline">New Appointment</span>
          <span className="sm:hidden">New</span>
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="calendar">
            <Calendar className="mr-2 h-4 w-4" />
            Calendar View
          </TabsTrigger>
          <TabsTrigger value="new">
            <Plus className="mr-2 h-4 w-4" />
            Schedule New
          </TabsTrigger>
        </TabsList>

        <TabsContent value="calendar">
          <CalendarView />
        </TabsContent>

        <TabsContent value="new">
          <AppointmentForm onAppointmentCreated={() => setActiveTab('calendar')} />
        </TabsContent>
      </Tabs>
    </div>
  )
}

