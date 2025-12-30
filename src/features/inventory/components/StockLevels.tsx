import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { AlertTriangle, Package, Plus, CheckCircle2, Clock3 } from 'lucide-react'
import { getMockInventory, getLowStockItems, reorderInventoryItem, receiveInventoryItem } from '@/services/mock/inventoryService'
import { toast } from 'react-hot-toast'

const getInventoryData = async () => {
  await new Promise(resolve => setTimeout(resolve, 300))
  return getMockInventory()
}

export function StockLevels() {
  const queryClient = useQueryClient()
  const { data: allItems = [], isLoading } = useQuery({
    queryKey: ['inventory'],
    queryFn: getInventoryData,
  })

  const handleReorder = (itemId: string, itemName: string) => {
    // Mark as ordered in mock data
    reorderInventoryItem(itemId)

    // Toast flow
    toast.promise(
      new Promise((resolve) => setTimeout(resolve, 1200)),
      {
        loading: `Placing purchase order for ${itemName}...`,
        success: `Purchase order for ${itemName} placed successfully!`,
        error: 'Failed to place order',
      }
    )

    // Simulate receiving after a short delay
    setTimeout(() => {
      receiveInventoryItem(itemId)
      queryClient.invalidateQueries({ queryKey: ['inventory'] })
      toast.success(`${itemName} restocked and now available`)
    }, 2200)
  }

  const lowStockItems = getLowStockItems()

  return (
    <div className="space-y-6">
      {lowStockItems.length > 0 && (
        <Card className="border-yellow-500 bg-yellow-50 dark:bg-yellow-950">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-yellow-900 dark:text-yellow-100">
              <AlertTriangle className="h-5 w-5" />
              Low Stock Alert
            </CardTitle>
            <CardDescription className="text-yellow-800 dark:text-yellow-200">
              {lowStockItems.length} items below minimum stock level
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {lowStockItems.map((item) => (
                <div key={item.id} className="flex items-center justify-between p-2 bg-white dark:bg-gray-900 rounded">
                  <div>
                    <div className="font-medium">{item.name}</div>
                    <div className="text-sm text-muted-foreground">
                      Current: {item.currentStock} {item.unit} • Min: {item.minStock} {item.unit}
                    </div>
                  </div>
                  <Badge variant="destructive">Low Stock</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="h-5 w-5" />
            Inventory Stock Levels
          </CardTitle>
          <CardDescription>Monitor and manage inventory</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8 text-muted-foreground">Loading inventory...</div>
          ) : allItems.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">No inventory items found</p>
            </div>
          ) : (
            <div className="space-y-4">
              {allItems.slice(0, 50).map((item) => {
                const stockPercentage = (item.currentStock / item.maxStock) * 100
                const isLow = item.currentStock < item.minStock
                const isNormal = item.currentStock >= item.minStock && item.currentStock < item.maxStock * 0.8

                return (
                  <div key={item.id} className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <div className="font-medium">{item.name}</div>
                        <div className="text-sm text-muted-foreground">{item.category}</div>
                      </div>
                      <div className="text-right">
                      <div className="font-semibold">{item.currentStock} {item.unit}</div>
                      <div className="text-xs text-muted-foreground flex items-center gap-2 flex-wrap justify-end">
                        <span>Min: {item.minStock}</span>
                        <span>Max: {item.maxStock}</span>
                        {item.status === 'Ordered' && (
                          <span className="inline-flex items-center gap-1 text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-100">
                            <Clock3 className="h-3 w-3" /> Ordered
                          </span>
                        )}
                        {item.status === 'In Stock' && (
                          <span className="inline-flex items-center gap-1 text-green-700 bg-green-50 px-2 py-0.5 rounded-full border border-green-100">
                            <CheckCircle2 className="h-3 w-3" /> In Stock
                          </span>
                        )}
                      </div>
                      </div>
                    </div>
                    {/* Expiry & Batch Info */}
                    <div className="flex flex-wrap gap-2 text-xs mb-2">
                      {item.batchNumber && (
                        <Badge variant="outline" className="text-xs bg-slate-50 dark:bg-slate-900">
                          Batch: {item.batchNumber}
                        </Badge>
                      )}
                      {item.expiryDate && (
                        <Badge
                          variant="outline"
                          className={`text-xs ${new Date(item.expiryDate) < new Date()
                            ? 'bg-red-100 text-red-800 border-red-200'
                            : new Date(item.expiryDate) < new Date(Date.now() + 90 * 24 * 60 * 60 * 1000) // 3 months
                              ? 'bg-orange-100 text-orange-800 border-orange-200'
                              : 'bg-green-50 text-green-700 border-green-200'
                            }`}
                        >
                          Exp: {new Date(item.expiryDate).toLocaleDateString()}
                        </Badge>
                      )}
                    </div>

                    <div className="w-full bg-muted rounded-full h-2 mb-2">
                      <div
                        className={`h-2 rounded-full ${isLow ? 'bg-red-500' : isNormal ? 'bg-green-500' : 'bg-blue-500'
                          }`}
                        style={{ width: `${Math.min(stockPercentage, 100)}%` }}
                      />
                    </div>
                    {isLow && (
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full text-blue-600 border-blue-200 hover:bg-blue-50"
                        onClick={() => handleReorder(item.id, item.name)}
                      >
                        <Plus className="mr-2 h-4 w-4" />
                        Reorder
                      </Button>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

