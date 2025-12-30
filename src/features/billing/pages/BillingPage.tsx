import { useState, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { InvoiceBuilder } from '../components/InvoiceBuilder'
import { InvoiceList } from '../components/InvoiceList'
import { PaymentProcessor } from '../components/PaymentProcessor'
import { usePatientStore } from '@/store/patientStore'
import { Button } from '@/components/ui/button'
import { Plus, Receipt, CreditCard, User } from 'lucide-react'
import { Invoice } from '@/types/billing'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card } from '@/components/ui/card'
import toast from 'react-hot-toast'
import { PatientSearch } from '@/features/patients/components/PatientSearch'
import { Patient } from '@/types/patient'

export function BillingPage() {
  const location = useLocation()
  const currentPatientFromStore = usePatientStore((state) => state.currentPatient)
  const [activeTab, setActiveTab] = useState('invoices')
  const [showPayment, setShowPayment] = useState(false)
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null)
  const [targetPatient, setTargetPatient] = useState<{ id: string; name: string } | null>(null)

  useEffect(() => {
    if (location.state?.patientId) {
      setActiveTab('create')
      setTargetPatient({
        id: location.state.patientId,
        name: location.state.patientName || 'Selected Patient'
      })
    } else if (currentPatientFromStore) {
      setTargetPatient({
        id: currentPatientFromStore.id,
        name: currentPatientFromStore.personalDetails.fullName
      })
    }
  }, [location.state, currentPatientFromStore])

  const handleInvoiceGenerated = (invoice: Invoice) => {
    setSelectedInvoice(invoice)
    setShowPayment(true)
    setActiveTab('payment')
  }

  const handlePaymentComplete = () => {
    toast.success('Payment completed successfully')
    setShowPayment(false)
    setSelectedInvoice(null)
    setActiveTab('invoices')
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4">
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl sm:text-3xl font-bold">Billing</h1>
          <p className="text-sm sm:text-base text-muted-foreground">Invoice and payment management</p>
        </div>
        <Button onClick={() => setActiveTab('create')} className="w-full sm:w-auto">
          <Plus className="mr-2 h-4 w-4" />
          <span className="hidden sm:inline">New Invoice</span>
          <span className="sm:hidden">New</span>
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="invoices">
            <Receipt className="mr-2 h-4 w-4" />
            Invoices
          </TabsTrigger>
          <TabsTrigger value="create">
            <Plus className="mr-2 h-4 w-4" />
            Create Invoice
          </TabsTrigger>
          {showPayment && selectedInvoice && (
            <TabsTrigger value="payment">
              <CreditCard className="mr-2 h-4 w-4" />
              Payment
            </TabsTrigger>
          )}
        </TabsList>

        <TabsContent value="invoices">
          <InvoiceList />
        </TabsContent>

        <TabsContent value="create">
          {!targetPatient ? (
            <Card className="border-dashed border-2 py-12 flex flex-col items-center justify-center space-y-4 bg-muted/20">
              <User className="h-12 w-12 text-muted-foreground animate-pulse" />
              <div className="text-center">
                <h3 className="text-lg font-semibold">No Patient Selected</h3>
                <p className="text-muted-foreground max-w-xs mx-auto mb-6">
                  Please search for a patient to start generating an invoice.
                </p>
                <div className="w-[400px]">
                  <PatientSearch
                    onPatientSelect={(p: Patient) => setTargetPatient({
                      id: p.id,
                      name: p.personalDetails.fullName
                    })}
                  />
                </div>
              </div>
            </Card>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg border border-blue-100 dark:border-blue-800">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-100 dark:bg-blue-800 rounded-full">
                    <User className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-blue-600 dark:text-blue-400 uppercase tracking-wider">Billing For</p>
                    <p className="font-bold text-lg">{targetPatient.name}</p>
                  </div>
                </div>
                <Button variant="ghost" size="sm" onClick={() => setTargetPatient(null)}>
                  Change Patient
                </Button>
              </div>

              <InvoiceBuilder
                patientId={targetPatient.id}
                patientName={targetPatient.name}
                onInvoiceGenerated={handleInvoiceGenerated}
              />
            </div>
          )}
        </TabsContent>

        {showPayment && selectedInvoice && (
          <TabsContent value="payment">
            <PaymentProcessor
              invoice={selectedInvoice}
              onPaymentComplete={handlePaymentComplete}
            />
          </TabsContent>
        )}
      </Tabs>
    </div>
  )
}
