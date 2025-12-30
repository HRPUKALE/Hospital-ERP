import { useQuery } from '@tanstack/react-query'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Pagination } from '@/components/ui/pagination'
import { formatCurrency, formatDate } from '@/lib/utils'
import { Invoice } from '@/types/billing'
import { Search, Receipt, Download, Eye, X, User } from 'lucide-react'
import { useDebounce } from '@/hooks/useDebounce'
import { useState, useEffect } from 'react'
import { getMockInvoices } from '@/services/mock/billingService'
import { InvoiceView } from './InvoiceView'

const getInvoices = async (): Promise<Invoice[]> => {
  await new Promise(resolve => setTimeout(resolve, 300))
  return getMockInvoices()
}

const ITEMS_PER_PAGE = 10

interface InvoiceListProps {
  patientId?: string
  patientName?: string
}

export function InvoiceList({ patientId, patientName }: InvoiceListProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [selectedViewInvoice, setSelectedViewInvoice] = useState<Invoice | null>(null)
  const debouncedQuery = useDebounce(searchQuery.trim(), 300)

  const { data: invoices = [], isLoading } = useQuery({
    queryKey: ['invoices', patientId],
    queryFn: async () => {
      const all = await getInvoices()
      if (patientId) {
        let filtered = all.filter(i => i.patientId === patientId)

        // Fix consistency: If we know the patientName from props, force it on the invoices
        if (patientName) {
          filtered = filtered.map(inv => ({ ...inv, patientName }))
        }

        return filtered
      }
      return all
    },
  })

  // Enhanced search functionality - searches across multiple fields
  const filteredInvoices = invoices.filter(inv => {
    if (!debouncedQuery) {
      return true // Show all invoices when search is empty
    }

    const query = debouncedQuery.toLowerCase()

    // Search in invoice number
    if (inv.invoiceNumber.toLowerCase().includes(query)) return true

    // Search in patient name
    if (inv.patientName.toLowerCase().includes(query)) return true

    // Search in UHD
    if (inv.uhd?.toLowerCase().includes(query)) return true

    // Search in patient ID
    if (inv.patientId.toLowerCase().includes(query)) return true

    // Search in bill type
    if (inv.billType.toLowerCase().includes(query)) return true

    // Search in status
    if (inv.status.toLowerCase().includes(query)) return true

    // Search in payment mode
    if (inv.paymentMode?.toLowerCase().includes(query)) return true

    // Search in referring doctor
    if (inv.referringDoctor?.toLowerCase().includes(query)) return true

    // Search in insurance provider
    if (inv.insuranceDetails?.provider?.toLowerCase().includes(query)) return true

    // Search in policy number
    if (inv.insuranceDetails?.policyNumber?.toLowerCase().includes(query)) return true

    // Search in item descriptions
    if (inv.items?.some(item =>
      item.description.toLowerCase().includes(query) ||
      item.code.toLowerCase().includes(query)
    )) return true

    // Search in invoice notes
    if (inv.notes?.toLowerCase().includes(query)) return true

    // Search by amount (if query is a number)
    const numericQuery = parseFloat(query.replace(/[^0-9.]/g, ''))
    if (!isNaN(numericQuery)) {
      if (
        Math.abs(inv.total - numericQuery) < 1 ||
        Math.abs(inv.balance - numericQuery) < 1 ||
        Math.abs(inv.paid - numericQuery) < 1
      ) {
        return true
      }
    }

    return false
  })

  // Reset to first page when search changes
  useEffect(() => {
    setCurrentPage(1)
  }, [debouncedQuery])

  // Calculate pagination
  const totalPages = Math.ceil(filteredInvoices.length / ITEMS_PER_PAGE) || 1
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE
  const paginatedInvoices = filteredInvoices.slice(startIndex, startIndex + ITEMS_PER_PAGE)

  const getStatusBadge = (status: Invoice['status']) => {
    const variants: Record<Invoice['status'], 'default' | 'secondary' | 'outline' | 'destructive'> = {
      Paid: 'default',
      'Partially Paid': 'secondary',
      Pending: 'outline',
      Cancelled: 'destructive',
      Draft: 'outline',
    }
    return <Badge variant={variants[status] || 'outline'}>{status}</Badge>
  }

  return (
    <>
      <Card className={patientId ? "border-0 shadow-none" : ""}>
        <CardHeader className={patientId ? "px-0 pt-0" : ""}>
          <CardTitle className="flex items-center gap-2">
            {!patientId && <Receipt className="h-5 w-5" />}
            {patientId ? 'Billing History' : 'Invoices'}
          </CardTitle>
          <CardDescription>
            {filteredInvoices.length} record{filteredInvoices.length !== 1 ? 's' : ''} found
          </CardDescription>
        </CardHeader>
        <CardContent className={patientId ? "px-0 space-y-4" : "space-y-4"}>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground z-10" />
            <Input
              placeholder="Search invoices..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  setSearchQuery('')
                }
              }}
              className={`pl-10 ${searchQuery ? 'pr-10' : ''}`}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {isLoading ? (
            <div className="text-center py-8">
              <div className="inline-block animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
              <p className="text-muted-foreground mt-2">Loading invoices...</p>
            </div>
          ) : filteredInvoices.length === 0 ? (
            <div className="text-center py-8">
              <Receipt className="h-12 w-12 text-muted-foreground mx-auto mb-2 opacity-50" />
              <p className="text-muted-foreground font-medium">
                {debouncedQuery ? `No invoices found matching "${debouncedQuery}"` : 'No invoices found'}
              </p>
            </div>
          ) : (
            <>
              <div className="space-y-2">
                {paginatedInvoices.map((invoice) => (
                  <div
                    key={invoice.id}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent transition-colors"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-semibold text-blue-600 dark:text-blue-400">{invoice.invoiceNumber}</span>
                        {getStatusBadge(invoice.status)}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {formatDate(invoice.createdAt)} • {invoice.billType}
                      </div>
                      <div className="flex items-center gap-1 mt-1 text-xs font-medium text-slate-600 dark:text-slate-400">
                        <User className="h-3 w-3" />
                        {invoice.patientName}
                      </div>
                    </div>
                    <div className="text-right mr-4">
                      <div className="font-bold text-lg">{formatCurrency(invoice.total)}</div>
                      {invoice.balance > 0 && (
                        <div className="text-xs font-medium text-red-600 bg-red-50 dark:bg-red-900/20 px-2 py-0.5 rounded-full inline-block mt-1">
                          Due: {formatCurrency(invoice.balance)}
                        </div>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <Button variant="ghost" size="icon" onClick={() => setSelectedViewInvoice(invoice)}>
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon">
                        <Download className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
              {totalPages > 1 && (
                <div className="pt-4 border-t">
                  <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={setCurrentPage}
                    itemsPerPage={ITEMS_PER_PAGE}
                    totalItems={filteredInvoices.length}
                  />
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      <InvoiceView
        invoice={selectedViewInvoice}
        open={!!selectedViewInvoice}
        onClose={() => setSelectedViewInvoice(null)}
      />
    </>
  )
}
