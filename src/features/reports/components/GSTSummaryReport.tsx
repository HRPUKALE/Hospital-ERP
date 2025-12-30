import { useState, useMemo } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { getMockInvoices } from '@/services/mock/billingService' // mocking data access
import { formatCurrency } from '@/lib/utils'

export function GSTSummaryReport() {
    const [period, setPeriod] = useState('month')

    // In a real app, this would use a query hook with date params
    const invoices = useMemo(() => {
        // Mocking filtering by period (returning all mock data for now)
        return getMockInvoices()
    }, [period])

    const summary = useMemo(() => {
        return invoices.reduce((acc, inv) => {
            acc.totalRevenue += inv.total
            acc.taxableValue += inv.subtotal - inv.discount

            if (inv.taxDetails) {
                acc.cgst += inv.taxDetails.cgst
                acc.sgst += inv.taxDetails.sgst
                acc.igst += inv.taxDetails.igst
            } else {
                // Fallback if taxDetails missing (old mock data?)
                acc.cgst += (inv.tax / 2)
                acc.sgst += (inv.tax / 2)
            }
            return acc
        }, { totalRevenue: 0, taxableValue: 0, cgst: 0, sgst: 0, igst: 0 })
    }, [invoices])

    return (
        <Card className="max-w-4xl mx-auto my-8">
            <CardHeader>
                <div className="flex justify-between items-center">
                    <div>
                        <CardTitle>GST Summary Report</CardTitle>
                        <CardDescription>Tax collected overview</CardDescription>
                    </div>
                    <Select value={period} onValueChange={setPeriod}>
                        <SelectTrigger className="w-[180px]">
                            <SelectValue placeholder="Select period" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="month">This Month</SelectItem>
                            <SelectItem value="quarter">This Quarter</SelectItem>
                            <SelectItem value="year">Financial Year</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </CardHeader>
            <CardContent className="space-y-6">

                {/* Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="p-4 border rounded bg-slate-50 dark:bg-slate-900/50">
                        <div className="text-sm text-muted-foreground">Total Revenue</div>
                        <div className="text-2xl font-bold">{formatCurrency(summary.totalRevenue)}</div>
                    </div>
                    <div className="p-4 border rounded bg-slate-50 dark:bg-slate-900/50">
                        <div className="text-sm text-muted-foreground">Taxable Value</div>
                        <div className="text-2xl font-bold">{formatCurrency(summary.taxableValue)}</div>
                    </div>
                    <div className="p-4 border rounded bg-slate-50 dark:bg-slate-900/50">
                        <div className="text-sm text-muted-foreground">Total GST Collected</div>
                        <div className="text-2xl font-bold">{formatCurrency(summary.cgst + summary.sgst + summary.igst)}</div>
                    </div>
                    <div className="p-4 border rounded bg-green-50 dark:bg-green-900/20 border-green-200">
                        <div className="text-sm text-muted-foreground">Invoices Generated</div>
                        <div className="text-2xl font-bold text-green-700">{invoices.length}</div>
                    </div>
                </div>

                {/* Detailed Breakdown */}
                <div className="rounded-md border">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Tax Component</TableHead>
                                <TableHead className="text-right">Rate Structure</TableHead>
                                <TableHead className="text-right">Collected Amount</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            <TableRow>
                                <TableCell className="font-medium">CGST (Central Tax)</TableCell>
                                <TableCell className="text-right">Standard (9%)</TableCell>
                                <TableCell className="text-right">{formatCurrency(summary.cgst)}</TableCell>
                            </TableRow>
                            <TableRow>
                                <TableCell className="font-medium">SGST (State Tax)</TableCell>
                                <TableCell className="text-right">Standard (9%)</TableCell>
                                <TableCell className="text-right">{formatCurrency(summary.sgst)}</TableCell>
                            </TableRow>
                            <TableRow>
                                <TableCell className="font-medium">IGST (Integrated Tax)</TableCell>
                                <TableCell className="text-right">Standard (18%)</TableCell>
                                <TableCell className="text-right">{formatCurrency(summary.igst)}</TableCell>
                            </TableRow>
                            {/* 
                  Note: In a real scenario, this table would row-wise show rates (5%, 12%, 18%) 
                  aggregated. For this mock, we assume mostly 18% services.
               */}
                            <TableRow className="bg-muted/50 font-bold">
                                <TableCell>Total Tax Information</TableCell>
                                <TableCell></TableCell>
                                <TableCell className="text-right">{formatCurrency(summary.cgst + summary.sgst + summary.igst)}</TableCell>
                            </TableRow>
                        </TableBody>
                    </Table>
                </div>
            </CardContent>
        </Card>
    )
}
