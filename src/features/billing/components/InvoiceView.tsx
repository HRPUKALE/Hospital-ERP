import { useState } from 'react'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "../../../components/ui/table"
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Invoice, Payment } from "@/types/billing"
import { formatCurrency, formatDate } from "@/lib/utils"
import { useQuery } from '@tanstack/react-query'
import { getPaymentsByInvoice } from '@/services/mock/billingService'
import { Plus, Printer, Download, CreditCard, History } from 'lucide-react'
import toast from 'react-hot-toast'

interface InvoiceViewProps {
    invoice: Invoice | null
    open: boolean
    onClose: () => void
}

export function InvoiceView({ invoice, open, onClose }: InvoiceViewProps) {
    const [showPaymentForm, setShowPaymentForm] = useState(false)
    const [paymentAmount, setPaymentAmount] = useState('')
    const [paymentMode, setPaymentMode] = useState('Cash')

    // Fetch detailed payment history
    const { data: payments = [], refetch } = useQuery({
        queryKey: ['invoice-payments', invoice?.id],
        queryFn: () => invoice ? getPaymentsByInvoice(invoice.id) : [],
        enabled: !!invoice
    })

    if (!invoice) return null

    const handleRecordPayment = async () => {
        const amount = parseFloat(paymentAmount)
        if (isNaN(amount) || amount <= 0) {
            toast.error('Invalid amount')
            return
        }
        if (amount > invoice.balance) {
            toast.error('Amount exceeds due balance')
            return
        }

        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 500))

        // In a real app, this would invalidate queries. For now, we just close and show success
        toast.success(`Payment of ${formatCurrency(amount)} recorded!`)
        setShowPaymentForm(false)
        setPaymentAmount('')
        // Optionally update the local view or refetch
        onClose() // Close for simple interactions, or we could update the local 'invoice' prop if we controlled it
    }

    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <div className="flex justify-between items-start pr-8">
                        <div>
                            <DialogTitle className="flex items-center gap-2 text-xl">
                                <span>Invoice #{invoice.invoiceNumber}</span>
                                <span className={`text-xs px-2 py-1 rounded-full border ${invoice.status === 'Paid' ? 'bg-green-50 text-green-700 border-green-200' :
                                        invoice.status === 'Pending' ? 'bg-orange-50 text-orange-700 border-orange-200' :
                                            'bg-blue-50 text-blue-700 border-blue-200'
                                    }`}>
                                    {invoice.status}
                                </span>
                            </DialogTitle>
                            <DialogDescription>
                                Issued: {formatDate(invoice.createdAt)}
                            </DialogDescription>
                        </div>
                        <div className="flex gap-2">
                            <Button variant="outline" size="sm">
                                <Printer className="h-4 w-4 mr-2" /> Print
                            </Button>
                            <Button variant="outline" size="sm">
                                <Download className="h-4 w-4 mr-2" /> Download
                            </Button>
                        </div>
                    </div>
                </DialogHeader>

                <div className="space-y-8 mt-2">

                    {/* 1. Details Section */}
                    <div className="grid grid-cols-2 gap-8 p-4 bg-slate-50/50 rounded-lg text-sm">
                        <div>
                            <p className="font-semibold text-slate-700">Billed To:</p>
                            <p className="text-lg font-bold mt-1 mb-1">{invoice.patientName}</p>
                            <p className="text-muted-foreground">UHID: {invoice.uhd}</p>
                            {invoice.patientId && <p className="text-muted-foreground text-xs">{invoice.patientId}</p>}
                        </div>
                        <div className="text-right">
                            <p className="font-semibold text-slate-700">Payment Summary:</p>
                            <div className="grid grid-cols-2 gap-x-8 gap-y-1 mt-2 text-sm">
                                <span className="text-muted-foreground">Total:</span>
                                <span className="font-medium">{formatCurrency(invoice.total)}</span>
                                <span className="text-muted-foreground">Paid:</span>
                                <span className="font-medium text-green-600">{formatCurrency(invoice.paid)}</span>
                                <span className="text-muted-foreground font-semibold">Balance:</span>
                                <span className="font-bold text-red-600">{formatCurrency(invoice.balance)}</span>
                            </div>
                        </div>
                    </div>

                    {/* 2. Items Table directly */}
                    <div>
                        <h3 className="font-semibold mb-3 flex items-center gap-2 text-sm text-slate-500 uppercase tracking-wide">
                            Line Items
                        </h3>
                        <div className="border rounded-lg overflow-hidden">
                            <Table>
                                <TableHeader className="bg-slate-50">
                                    <TableRow>
                                        <TableHead>Description</TableHead>
                                        <TableHead className="w-[100px] text-right">Cost</TableHead>
                                        <TableHead className="w-[80px] text-right">Qty</TableHead>
                                        <TableHead className="w-[100px] text-right">Total</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {invoice.items.map((item) => (
                                        <TableRow key={item.id}>
                                            <TableCell className="font-medium">
                                                {item.description}
                                                <div className="text-xs text-muted-foreground">{item.code}</div>
                                            </TableCell>
                                            <TableCell className="text-right">{formatCurrency(item.unitPrice)}</TableCell>
                                            <TableCell className="text-right">{item.quantity}</TableCell>
                                            <TableCell className="text-right">{formatCurrency(item.total)}</TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    </div>

                    {/* 3. Payment History & Actions */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

                        {/* History Column */}
                        <div>
                            <h3 className="font-semibold mb-3 flex items-center gap-2 text-sm text-slate-500 uppercase tracking-wide">
                                <History className="h-4 w-4" /> Payment History
                            </h3>
                            {payments.length > 0 ? (
                                <div className="space-y-3">
                                    {payments.map(pay => (
                                        <div key={pay.id} className="flex justify-between items-center p-3 border rounded-lg bg-white shadow-sm">
                                            <div>
                                                <div className="font-medium text-sm">{formatCurrency(pay.amount)}</div>
                                                <div className="text-xs text-muted-foreground">{formatDate(pay.paidAt)} via {pay.mode}</div>
                                            </div>
                                            <div className="text-xs font-mono bg-slate-100 px-2 py-1 rounded text-slate-500">
                                                {pay.id.split('-')[1]}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-sm text-muted-foreground italic p-4 border border-dashed rounded bg-slate-50">
                                    No payments recorded yet.
                                </div>
                            )}
                        </div>

                        {/* Action Column */}
                        <div>
                            <h3 className="font-semibold mb-3 flex items-center gap-2 text-sm text-slate-500 uppercase tracking-wide">
                                <CreditCard className="h-4 w-4" /> Outstanding Balance
                            </h3>
                            {invoice.balance > 0 ? (
                                <div className="p-4 border rounded-lg bg-red-50/50 border-red-100">
                                    <div className="flex justify-between items-end mb-4">
                                        <div>
                                            <p className="text-xs text-red-600 font-medium">AMOUNT DUE</p>
                                            <p className="text-3xl font-bold text-red-700">{formatCurrency(invoice.balance)}</p>
                                        </div>
                                        {!showPaymentForm && (
                                            <Button onClick={() => setShowPaymentForm(true)} size="sm" className="bg-red-600 hover:bg-red-700 text-white">
                                                Pay Now
                                            </Button>
                                        )}
                                    </div>

                                    {showPaymentForm && (
                                        <div className="space-y-3 pt-3 border-t border-red-200 animate-in slide-in-from-top-2">
                                            <div className="grid grid-cols-2 gap-3">
                                                <div className="space-y-1">
                                                    <Label className="text-xs">Amount</Label>
                                                    <Input
                                                        type="number"
                                                        value={paymentAmount}
                                                        onChange={(e) => setPaymentAmount(e.target.value)}
                                                        placeholder={invoice.balance.toString()}
                                                        className="bg-white"
                                                    />
                                                </div>
                                                <div className="space-y-1">
                                                    <Label className="text-xs">Mode</Label>
                                                    <Select value={paymentMode} onValueChange={setPaymentMode}>
                                                        <SelectTrigger className="bg-white">
                                                            <SelectValue />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="Cash">Cash</SelectItem>
                                                            <SelectItem value="Card">Card</SelectItem>
                                                            <SelectItem value="UPI">UPI</SelectItem>
                                                            <SelectItem value="Insurance">Insurance</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                            </div>
                                            <div className="flex gap-2">
                                                <Button size="sm" variant="ghost" onClick={() => setShowPaymentForm(false)} className="flex-1">Cancel</Button>
                                                <Button size="sm" onClick={handleRecordPayment} className="flex-1 bg-green-600 hover:bg-green-700">
                                                    Confirm
                                                </Button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <div className="p-6 border rounded-lg bg-green-50/50 border-green-100 flex flex-col items-center justify-center text-center">
                                    <div className="h-10 w-10 bg-green-100 rounded-full flex items-center justify-center mb-2">
                                        <Check className="h-6 w-6 text-green-600" />
                                    </div>
                                    <p className="font-bold text-green-800">Fully Paid</p>
                                    <p className="text-xs text-green-600">No balance remaining.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    )
}

function Check({ className }: { className?: string }) {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
        >
            <polyline points="20 6 9 17 4 12" />
        </svg>
    )
}
