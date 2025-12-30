import { useState, useMemo, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Pagination } from '@/components/ui/pagination'
import { CreditCard, Calendar, DollarSign, Building2, CheckCircle, XCircle } from 'lucide-react'
import { formatCurrency, formatDate } from '@/lib/utils'
import toast from 'react-hot-toast'

const ITEMS_PER_PAGE = 5

interface Subscription {
  id: string
  hospitalId: string
  hospitalName: string
  plan: 'Trial' | 'Standard' | 'Professional' | 'Enterprise'
  status: 'active' | 'expired' | 'cancelled' | 'pending'
  startDate: Date
  endDate: Date
  amount: number
  billingCycle: 'monthly' | 'quarterly' | 'yearly'
  features: string[]
}

// Mock subscriptions data
const mockSubscriptions: Subscription[] = [
  {
    id: 'sub-1',
    hospitalId: 'hosp-1',
    hospitalName: 'City General Hospital',
    plan: 'Enterprise',
    status: 'active',
    startDate: new Date('2023-01-15'),
    endDate: new Date('2024-01-15'),
    amount: 50000,
    billingCycle: 'monthly',
    features: ['Unlimited users', 'Priority support', 'Custom integrations', 'Advanced analytics'],
  },
  {
    id: 'sub-2',
    hospitalId: 'hosp-2',
    hospitalName: 'Metro Medical Center',
    plan: 'Professional',
    status: 'active',
    startDate: new Date('2023-03-20'),
    endDate: new Date('2024-03-20'),
    amount: 30000,
    billingCycle: 'monthly',
    features: ['Up to 200 users', 'Email support', 'Standard integrations'],
  },
  {
    id: 'sub-3',
    hospitalId: 'hosp-3',
    hospitalName: 'Regional Health Care',
    plan: 'Trial',
    status: 'active',
    startDate: new Date('2024-01-10'),
    endDate: new Date('2024-02-10'),
    amount: 0,
    billingCycle: 'monthly',
    features: ['Up to 50 users', 'Basic features', 'Community support'],
  },
  {
    id: 'sub-4',
    hospitalId: 'hosp-4',
    hospitalName: 'Community Hospital',
    plan: 'Standard',
    status: 'active',
    startDate: new Date('2023-06-05'),
    endDate: new Date('2024-06-05'),
    amount: 15000,
    billingCycle: 'monthly',
    features: ['Up to 100 users', 'Email support'],
  },
  {
    id: 'sub-5',
    hospitalId: 'hosp-5',
    hospitalName: 'Sunrise Medical',
    plan: 'Standard',
    status: 'expired',
    startDate: new Date('2023-08-12'),
    endDate: new Date('2024-01-12'),
    amount: 15000,
    billingCycle: 'monthly',
    features: ['Up to 100 users', 'Email support'],
  },
]

export function SubscriptionManagement() {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>(mockSubscriptions)
  const [filterPlan, setFilterPlan] = useState<string>('all')
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [currentPage, setCurrentPage] = useState(1)

  const filteredSubscriptions = useMemo(() => {
    return subscriptions.filter(sub => {
      const planMatch = filterPlan === 'all' || sub.plan === filterPlan
      const statusMatch = filterStatus === 'all' || sub.status === filterStatus
      return planMatch && statusMatch
    })
  }, [subscriptions, filterPlan, filterStatus])

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1)
  }, [filterPlan, filterStatus])

  // Calculate pagination
  const totalPages = Math.ceil(filteredSubscriptions.length / ITEMS_PER_PAGE)
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE
  const endIndex = startIndex + ITEMS_PER_PAGE
  const paginatedSubscriptions = filteredSubscriptions.slice(startIndex, endIndex)

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
      case 'expired':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
      case 'cancelled':
        return 'bg-gray-100 text-gray-800'
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getPlanColor = (plan: string) => {
    switch (plan) {
      case 'Enterprise':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200'
      case 'Professional':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
      case 'Standard':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
      case 'Trial':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const handleRenew = (subscription: Subscription) => {
    // Renew for 1 year from today
    const newEndDate = new Date()
    newEndDate.setFullYear(newEndDate.getFullYear() + 1)
    
    setSubscriptions(subscriptions.map(sub =>
      sub.id === subscription.id
        ? {
            ...sub,
            status: 'active',
            startDate: new Date(),
            endDate: newEndDate,
          }
        : sub
    ))
    toast.success(`Subscription renewed for ${subscription.hospitalName} until ${formatDate(newEndDate)}`)
  }

  const handleCancel = (subscription: Subscription) => {
    if (confirm(`Are you sure you want to cancel subscription for ${subscription.hospitalName}? This will take effect at the end of the current billing period.`)) {
      setSubscriptions(subscriptions.map(sub =>
        sub.id === subscription.id
          ? { ...sub, status: 'cancelled' }
          : sub
      ))
      toast.success(`Subscription cancelled for ${subscription.hospitalName}`)
    }
  }

  const totalRevenue = subscriptions
    .filter(s => s.status === 'active')
    .reduce((sum, s) => sum + s.amount, 0)

  const activeSubscriptions = subscriptions.filter(s => s.status === 'active').length

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Active Subscriptions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeSubscriptions}</div>
            <p className="text-xs text-muted-foreground">of {subscriptions.length} total</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Monthly Recurring Revenue</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(totalRevenue)}</div>
            <p className="text-xs text-muted-foreground">From active subscriptions</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Expiring Soon</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {subscriptions.filter(s => {
                const daysUntilExpiry = Math.ceil(
                  (s.endDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
                )
                return s.status === 'active' && daysUntilExpiry <= 30 && daysUntilExpiry > 0
              }).length}
            </div>
            <p className="text-xs text-muted-foreground">In next 30 days</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5" />
            Subscriptions
          </CardTitle>
          <CardDescription>
            Manage hospital subscriptions and billing
            {filteredSubscriptions.length > ITEMS_PER_PAGE && ` • Page ${currentPage} of ${totalPages}`}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <Label>Filter by Plan</Label>
              <Select value={filterPlan} onValueChange={setFilterPlan}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Plans</SelectItem>
                  <SelectItem value="Trial">Trial</SelectItem>
                  <SelectItem value="Standard">Standard</SelectItem>
                  <SelectItem value="Professional">Professional</SelectItem>
                  <SelectItem value="Enterprise">Enterprise</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex-1">
              <Label>Filter by Status</Label>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="expired">Expired</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            {filteredSubscriptions.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No subscriptions found
              </div>
            ) : (
              <>
                {paginatedSubscriptions.map((subscription) => {
                const daysUntilExpiry = Math.ceil(
                  (subscription.endDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
                )
                const isExpiringSoon = daysUntilExpiry <= 30 && daysUntilExpiry > 0

                return (
                  <div
                    key={subscription.id}
                    className="p-4 border rounded-lg hover:bg-accent transition-colors"
                  >
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-2 flex-wrap">
                          <Building2 className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                          <h3 className="font-semibold text-lg truncate">{subscription.hospitalName}</h3>
                          <Badge className={getPlanColor(subscription.plan)}>
                            {subscription.plan}
                          </Badge>
                          <Badge className={getStatusColor(subscription.status)}>
                            {subscription.status}
                          </Badge>
                          {isExpiringSoon && subscription.status === 'active' && (
                            <Badge variant="destructive">Expiring Soon</Badge>
                          )}
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm mb-3">
                          <div>
                            <span className="text-muted-foreground">Amount:</span>
                            <div className="font-semibold">
                              {subscription.amount > 0 ? formatCurrency(subscription.amount) : 'Free'}
                            </div>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Billing:</span>
                            <div className="font-semibold capitalize">{subscription.billingCycle}</div>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Start Date:</span>
                            <div className="font-semibold">{formatDate(subscription.startDate)}</div>
                          </div>
                          <div>
                            <span className="text-muted-foreground">End Date:</span>
                            <div className="font-semibold">
                              {formatDate(subscription.endDate)}
                              {isExpiringSoon && (
                                <span className="text-destructive ml-1">({daysUntilExpiry}d left)</span>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {subscription.features.map((feature, idx) => (
                            <Badge key={idx} variant="outline" className="text-xs">
                              {feature}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      <div className="flex gap-2 flex-shrink-0">
                        {subscription.status === 'active' && (
                          <>
                            <Button variant="outline" onClick={() => handleRenew(subscription)}>
                              Renew
                            </Button>
                            <Button variant="destructive" onClick={() => handleCancel(subscription)}>
                              Cancel
                            </Button>
                          </>
                        )}
                        {subscription.status === 'expired' && (
                          <Button onClick={() => handleRenew(subscription)}>
                            Renew Subscription
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}
                {totalPages > 1 && (
                  <div className="pt-4 border-t">
                    <Pagination
                      currentPage={currentPage}
                      totalPages={totalPages}
                      onPageChange={setCurrentPage}
                      itemsPerPage={ITEMS_PER_PAGE}
                      totalItems={filteredSubscriptions.length}
                    />
                  </div>
                )}
              </>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

