import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { getLabTestCatalog, findLabTestByName } from '@/services/mock/labData'
import { LabTestOrder } from '@/types/medical'
import { X, Plus, FlaskConical } from 'lucide-react'
import toast from 'react-hot-toast'

interface OrderPanelProps {
  onOrdersChange: (orders: LabTestOrder[]) => void
}

export function OrderPanel({ onOrdersChange }: OrderPanelProps) {
  const [orders, setOrders] = useState<LabTestOrder[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedTest, setSelectedTest] = useState<string>('')
  const [priority, setPriority] = useState<LabTestOrder['priority']>('Routine')
  const [instructions, setInstructions] = useState('')

  const labTests = getLabTestCatalog()
  const filteredTests = labTests.filter(test =>
    test.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    test.code.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const handleAddTest = () => {
    if (!selectedTest) {
      toast.error('Please select a test')
      return
    }

    const test = findLabTestByName(selectedTest)
    if (!test) {
      toast.error('Test not found')
      return
    }

    const newOrder: LabTestOrder = {
      id: `order-${Date.now()}`,
      testId: test.id,
      testName: test.name,
      category: test.category,
      specimen: test.specimen,
      priority,
      instructions: instructions || undefined,
      orderedBy: 'doctor-1', // Would come from auth
      orderedAt: new Date(),
      status: 'Ordered',
    }

    const newOrders = [...orders, newOrder]
    setOrders(newOrders)
    onOrdersChange(newOrders)

    // Reset form
    setSelectedTest('')
    setSearchQuery('')
    setInstructions('')
    setPriority('Routine')
    toast.success('Test ordered')
  }

  const handleRemoveOrder = (id: string) => {
    const newOrders = orders.filter(order => order.id !== id)
    setOrders(newOrders)
    onOrdersChange(newOrders)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FlaskConical className="h-5 w-5" />
          Lab & Radiology Orders
        </CardTitle>
        <CardDescription>Order diagnostic tests</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label>Search Test</Label>
          <Input
            placeholder="Type test name or code..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value)
              if (e.target.value) {
                const firstMatch = filteredTests[0]
                if (firstMatch) setSelectedTest(firstMatch.name)
              }
            }}
          />
          {searchQuery && filteredTests.length > 0 && (
            <div className="border rounded-md max-h-40 overflow-y-auto">
              {filteredTests.slice(0, 5).map((test) => (
                <div
                  key={test.id}
                  className="p-2 hover:bg-accent cursor-pointer"
                  onClick={() => {
                    setSelectedTest(test.name)
                    setSearchQuery(test.name)
                  }}
                >
                  <div className="font-medium">{test.name}</div>
                  <div className="text-xs text-muted-foreground">{test.code} • {test.category}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Priority</Label>
            <Select value={priority} onValueChange={(value) => setPriority(value as LabTestOrder['priority'])}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Routine">Routine</SelectItem>
                <SelectItem value="Urgent">Urgent</SelectItem>
                <SelectItem value="Stat">Stat</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-2">
          <Label>Instructions</Label>
          <Input
            placeholder="Special instructions..."
            value={instructions}
            onChange={(e) => setInstructions(e.target.value)}
          />
        </div>

        <Button onClick={handleAddTest} className="w-full">
          <Plus className="mr-2 h-4 w-4" />
          Add Order
        </Button>

        {orders.length > 0 && (
          <div className="border-t pt-4">
            <h3 className="font-semibold mb-2">Current Orders ({orders.length})</h3>
            <div className="space-y-2">
              {orders.map((order) => (
                <div key={order.id} className="flex items-start justify-between p-3 border rounded-lg">
                  <div className="flex-1">
                    <div className="font-medium">{order.testName}</div>
                    <div className="text-sm text-muted-foreground">
                      {order.category} • {order.specimen}
                    </div>
                    <Badge variant="outline" className="mt-1">
                      {order.priority}
                    </Badge>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleRemoveOrder(order.id)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

