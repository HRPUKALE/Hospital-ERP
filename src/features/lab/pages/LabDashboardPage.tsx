import { useState, useMemo, useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { formatDistanceToNow, addHours, isPast } from 'date-fns'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { ResultEntry } from '../components/ResultEntry'
import { getLabTestCatalog } from '@/services/mock/labData'
import { LabTestOrder } from '@/types/medical'
import { FlaskConical, CheckCircle, Clock, AlertTriangle, AlertCircle, Search, Filter, ChevronLeft, ChevronRight } from 'lucide-react'
import { getMockLabOrders } from '@/services/mock/labService'

const getLabOrders = async (): Promise<LabTestOrder[]> => {
  await new Promise(resolve => setTimeout(resolve, 300))
  return getMockLabOrders()
}

const ITEMS_PER_PAGE = 10

export function LabDashboardPage() {
  const [selectedOrder, setSelectedOrder] = useState<LabTestOrder | null>(null)
  const [showResultEntry, setShowResultEntry] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterPriority, setFilterPriority] = useState<string>('all')
  const [activeTab, setActiveTab] = useState('pending')
  const [currentPage, setCurrentPage] = useState(1)

  const { data: orders = [], isLoading } = useQuery({
    queryKey: ['lab-orders'],
    queryFn: getLabOrders,
  })

  // Reset pagination when filters change
  useEffect(() => {
    setCurrentPage(1)
  }, [searchQuery, filterPriority, activeTab])

  // Memoized catalog for TAT lookup
  const catalog = useMemo(() => getLabTestCatalog(), [])

  // Process orders with derived TAT data
  const processedOrders = useMemo(() => {
    return orders.map(order => {
      // Find the test in catalog to get TAT
      const testDef = catalog.find(t => t.code === order.testId) || catalog.find(t => t.name === order.testName)

      // Parse TAT (e.g., "4 hours" -> 4)
      const tatHours = testDef?.tat ? parseInt(testDef.tat.match(/(\d+)/)?.[0] || '24') : 24
      const deadline = addHours(new Date(order.orderedAt), tatHours)
      const isOverdue = isPast(deadline)

      return {
        ...order,
        deadline,
        isOverdue,
        tatText: testDef?.tat || '24h'
      }
    })
  }, [orders, catalog])

  // Filter and sort
  const filteredOrders = useMemo(() => {
    return processedOrders
      .filter(order => {
        // Tab Filtering
        const isPending = ['Ordered', 'Collected', 'Processing'].includes(order.status)
        if (activeTab === 'pending' && !isPending) return false
        if (activeTab === 'history' && isPending) return false

        const matchesSearch =
          order.patientName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          order.testName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          order.id.toLowerCase().includes(searchQuery.toLowerCase())

        const matchesPriority = filterPriority === 'all' ||
          (filterPriority === 'urgent' && (order.priority === 'Urgent' || order.priority === 'Stat')) ||
          (filterPriority === 'overdue' && order.isOverdue)

        return matchesSearch && matchesPriority
      })
      .sort((a, b) => {
        // Sort by overdue first, then priority, then date
        if (activeTab === 'pending') {
          if (a.isOverdue && !b.isOverdue) return -1
          if (!a.isOverdue && b.isOverdue) return 1
          if (a.priority === 'Stat' && b.priority !== 'Stat') return -1
          if (a.priority !== 'Stat' && b.priority === 'Stat') return 1
          return a.deadline.getTime() - b.deadline.getTime() // Due soonest first
        } else {
          // For history, sort by most recent first
          return new Date(b.orderedAt).getTime() - new Date(a.orderedAt).getTime()
        }
      })
  }, [processedOrders, searchQuery, filterPriority, activeTab])

  // Pagination Logic
  const totalPages = Math.ceil(filteredOrders.length / ITEMS_PER_PAGE)
  const paginatedOrders = filteredOrders.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  )

  const handleResultSubmit = () => {
    setShowResultEntry(false)
    setSelectedOrder(null)
  }

  const getStatusIcon = (status: string, isOverdue: boolean) => {
    if (status === 'Completed') return <CheckCircle className="h-4 w-4 text-green-500" />
    if (status === 'Cancelled') return <AlertCircle className="h-4 w-4 text-muted-foreground" />
    if (isOverdue) return <AlertCircle className="h-4 w-4 text-red-500 animate-pulse" />
    if (status === 'Processing') return <Clock className="h-4 w-4 text-blue-500" />
    return <Clock className="h-4 w-4 text-gray-500" />
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Lab Dashboard</h1>
          <p className="text-sm sm:text-base text-muted-foreground">Manage test orders, view TAT, and enter results</p>
        </div>
        <div className="flex items-center gap-2">
          {/* Add any global actions here if needed */}
        </div>
      </div>

      {showResultEntry && selectedOrder ? (
        <ResultEntry
          orderId={selectedOrder.id}
          testId={selectedOrder.testId}
          testName={selectedOrder.testName}
          onResultSubmit={handleResultSubmit}
          onBack={handleResultSubmit}
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-3">
          <Card className="lg:col-span-2 border-none shadow-md bg-card/50 backdrop-blur-sm">
            <CardHeader className="pb-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <FlaskConical className="h-5 w-5 text-primary" />
                    {activeTab === 'pending' ? 'Pending Test Orders' : 'Order History'}
                  </CardTitle>
                  <CardDescription>{filteredOrders.length} orders found</CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search patient or test..."
                      className="pl-8 w-[180px] sm:w-[240px]"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                  <Select value={filterPriority} onValueChange={setFilterPriority}>
                    <SelectTrigger className="w-[130px]">
                      <Filter className="w-4 h-4 mr-2" />
                      <SelectValue placeholder="Filter" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Orders</SelectItem>
                      <SelectItem value="urgent">Urgent / Stat</SelectItem>
                      <SelectItem value="overdue">Overdue</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="mt-4">
                <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                  <TabsList className="grid w-full grid-cols-2 max-w-[400px]">
                    <TabsTrigger value="pending">Worklist (Pending)</TabsTrigger>
                    <TabsTrigger value="history">Completed / History</TabsTrigger>
                  </TabsList>
                </Tabs>
              </div>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="text-center py-12 text-muted-foreground">Loading orders...</div>
              ) : filteredOrders.length === 0 ? (
                <div className="text-center py-12 border-2 border-dashed rounded-lg">
                  <p className="text-muted-foreground">No orders found matching your criteria</p>
                </div>
              ) : (
                <>
                  <div className="space-y-3">
                    {paginatedOrders.map((order) => (
                      <div
                        key={order.id}
                        className={`flex flex-col sm:flex-row p-4 border rounded-xl hover:bg-accent/50 transition-colors cursor-pointer gap-3 sm:items-center
                          ${order.isOverdue ? 'border-red-200 dark:border-red-900/50 bg-red-50/50 dark:bg-red-900/10' : 'bg-card'}
                          ${order.priority === 'Stat' ? 'border-l-4 border-l-destructive' : ''}
                        `}
                        onClick={() => {
                          setSelectedOrder(order)
                          setShowResultEntry(true)
                        }}
                      >
                        <div className="flex-1 space-y-1">
                          <div className="flex items-center justify-between sm:justify-start sm:gap-4">
                            <span className="font-semibold text-foreground">{order.patientName || 'Unknown Patient'}</span>
                            <span className="text-xs font-mono text-muted-foreground">{order.patientId || 'N/A'}</span>
                          </div>

                          <div className="flex items-center gap-2 text-sm">
                            <span className="font-medium text-primary">{order.testName}</span>
                            <span className="text-muted-foreground hidden sm:inline">•</span>
                            <span className="text-muted-foreground text-xs">{order.category}</span>
                          </div>

                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              Ord: {formatDistanceToNow(new Date(order.orderedAt))} ago
                            </span>
                            <span className={`flex items-center gap-1 font-medium ${order.isOverdue ? 'text-red-500' : 'text-amber-500'}`}>
                              {order.isOverdue ? (
                                <>
                                  <AlertTriangle className="w-3 h-3" />
                                  Overdue by {formatDistanceToNow(order.deadline)}
                                </>
                              ) : (
                                <>
                                  Due in {formatDistanceToNow(order.deadline)}
                                </>
                              )}
                            </span>
                          </div>
                        </div>

                        <div className="flex sm:flex-col items-center sm:items-end gap-2 shrink-0">
                          <div className="flex items-center gap-2">
                            {getStatusIcon(order.status, order.isOverdue)}
                            <Badge
                              variant={
                                order.priority === 'Stat' ? 'destructive' :
                                  order.priority === 'Urgent' ? 'default' : 'outline'
                              }
                              className="capitalize"
                            >
                              {order.priority}
                            </Badge>
                          </div>
                          <div className="text-xs text-muted-foreground hidden sm:block">
                            TAT: {order.tatText}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Pagination Controls */}
                  <div className="flex items-center justify-between mt-6 pt-4 border-t">
                    <div className="text-sm text-muted-foreground">
                      Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1} to {Math.min(currentPage * ITEMS_PER_PAGE, filteredOrders.length)} of {filteredOrders.length}
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                        disabled={currentPage === 1}
                      >
                        <ChevronLeft className="h-4 w-4 mr-1" />
                        Previous
                      </Button>
                      <span className="text-sm font-medium px-2">
                        Page {currentPage} of {Math.max(1, totalPages)}
                      </span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                        disabled={currentPage >= totalPages}
                      >
                        Next
                        <ChevronRight className="h-4 w-4 ml-1" />
                      </Button>
                    </div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          <Card className="h-fit">
            <CardHeader>
              <CardTitle>Test Catalog & TAT</CardTitle>
              <CardDescription>Standard turnaround times</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2">
                {catalog.slice(0, 15).map((test) => (
                  <div key={test.id} className="p-3 border rounded-lg bg-card/50 text-sm">
                    <div className="font-medium flex justify-between">
                      {test.name}
                      <span className="text-xs font-mono bg-muted px-1.5 py-0.5 rounded">{test.code}</span>
                    </div>
                    <div className="flex justify-between mt-2 text-muted-foreground">
                      <span>{test.category}</span>
                      <span className="font-medium text-foreground">{test.tat}</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}

