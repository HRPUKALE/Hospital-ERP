import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Invoice, Payment } from '@/types/billing'
import { formatCurrency } from '@/lib/utils'
import { CreditCard, Wallet, Banknote, Receipt, CheckCircle } from 'lucide-react'
import toast from 'react-hot-toast'

interface PaymentProcessorProps {
  invoice: Invoice
  onPaymentComplete?: (payment: Payment) => void
}

export function PaymentProcessor({ invoice, onPaymentComplete }: PaymentProcessorProps) {
  const [paymentMode, setPaymentMode] = useState<Payment['mode']>('Cash')
  const [amount, setAmount] = useState(invoice.balance)
  const [transactionId, setTransactionId] = useState('')
  const [referenceNumber, setReferenceNumber] = useState('')
  const [notes, setNotes] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)

  const handlePayment = async () => {
    if (amount <= 0 || amount > invoice.balance) {
      toast.error('Invalid payment amount')
      return
    }

    if ((paymentMode === 'Card' || paymentMode === 'UPI') && !transactionId) {
      toast.error('Transaction ID is required')
      return
    }

    setIsProcessing(true)
    try {
      // Simulate payment processing
      await new Promise(resolve => setTimeout(resolve, 1500))

      const payment: Payment = {
        id: `payment-${Date.now()}`,
        invoiceId: invoice.id,
        amount,
        mode: paymentMode,
        transactionId: transactionId || undefined,
        referenceNumber: referenceNumber || undefined,
        paidAt: new Date(),
        receivedBy: 'receptionist-1', // Would come from auth
        notes: notes || undefined,
      }

      toast.success('Payment processed successfully')
      onPaymentComplete?.(payment)
    } catch (error) {
      toast.error('Payment processing failed')
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Receipt className="h-5 w-5" />
          Process Payment
        </CardTitle>
        <CardDescription>Invoice #{invoice.invoiceNumber}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="p-4 bg-muted rounded-lg space-y-2">
          <div className="flex justify-between">
            <span>Total Amount:</span>
            <span className="font-semibold">{formatCurrency(invoice.total)}</span>
          </div>
          <div className="flex justify-between">
            <span>Paid:</span>
            <span>{formatCurrency(invoice.paid)}</span>
          </div>
          <div className="flex justify-between border-t pt-2 font-semibold">
            <span>Balance:</span>
            <span>{formatCurrency(invoice.balance)}</span>
          </div>
        </div>

        <div className="space-y-2">
          <Label>Payment Amount</Label>
          <Input
            type="number"
            min="0"
            max={invoice.balance}
            value={amount}
            onChange={(e) => setAmount(parseFloat(e.target.value) || 0)}
            disabled={isProcessing}
          />
          <p className="text-xs text-muted-foreground">
            Maximum: {formatCurrency(invoice.balance)}
          </p>
        </div>

        <div className="space-y-2">
          <Label>Payment Mode</Label>
          <Select value={paymentMode} onValueChange={(value) => setPaymentMode(value as Payment['mode'])}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Cash">
                <div className="flex items-center gap-2">
                  <Banknote className="h-4 w-4" />
                  Cash
                </div>
              </SelectItem>
              <SelectItem value="Card">
                <div className="flex items-center gap-2">
                  <CreditCard className="h-4 w-4" />
                  Card
                </div>
              </SelectItem>
              <SelectItem value="UPI">
                <div className="flex items-center gap-2">
                  <Wallet className="h-4 w-4" />
                  UPI
                </div>
              </SelectItem>
              <SelectItem value="Cheque">Cheque</SelectItem>
              <SelectItem value="Insurance">Insurance</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {(paymentMode === 'Card' || paymentMode === 'UPI') && (
          <div className="space-y-2">
            <Label>Transaction ID *</Label>
            <Input
              placeholder="Enter transaction ID"
              value={transactionId}
              onChange={(e) => setTransactionId(e.target.value)}
              disabled={isProcessing}
            />
          </div>
        )}

        {paymentMode === 'Cheque' && (
          <div className="space-y-2">
            <Label>Cheque Number *</Label>
            <Input
              placeholder="Enter cheque number"
              value={referenceNumber}
              onChange={(e) => setReferenceNumber(e.target.value)}
              disabled={isProcessing}
            />
          </div>
        )}

        <div className="space-y-2">
          <Label>Notes</Label>
          <Input
            placeholder="Additional notes (optional)"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            disabled={isProcessing}
          />
        </div>

        <div className="p-4 bg-green-50 dark:bg-green-950 rounded-lg border border-green-200 dark:border-green-800">
          <div className="flex items-center justify-between">
            <span className="font-semibold">Amount to Pay:</span>
            <span className="text-2xl font-bold text-green-600 dark:text-green-400">
              {formatCurrency(amount)}
            </span>
          </div>
        </div>

        <Button
          onClick={handlePayment}
          className="w-full"
          size="lg"
          disabled={isProcessing || amount <= 0}
        >
          {isProcessing ? (
            'Processing...'
          ) : (
            <>
              <CheckCircle className="mr-2 h-4 w-4" />
              Process Payment
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  )
}

