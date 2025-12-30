import { useState } from 'react'
import { RegistrationWizard } from '../components/RegistrationWizard'
import { CompleteRegistrationWizard } from '../components/CompleteRegistrationWizard'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { FileText, Zap } from 'lucide-react'

export function RegistrationPage() {
  const [activeTab, setActiveTab] = useState('complete')

  return (
    <div className="space-y-4 sm:space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold">Patient Registration</h1>
        <p className="text-sm sm:text-base text-muted-foreground">Register a new patient</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="complete">
            <FileText className="mr-2 h-4 w-4" />
            Complete Registration
          </TabsTrigger>
          <TabsTrigger value="quick">
            <Zap className="mr-2 h-4 w-4" />
            Quick Registration
          </TabsTrigger>
        </TabsList>

        <TabsContent value="complete">
          <CompleteRegistrationWizard />
        </TabsContent>

        <TabsContent value="quick">
          <RegistrationWizard />
        </TabsContent>
      </Tabs>
    </div>
  )
}

