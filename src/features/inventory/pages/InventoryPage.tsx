import { StockLevels } from '../components/StockLevels'

export function InventoryPage() {
  return (
    <div className="space-y-4 sm:space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold">Inventory</h1>
        <p className="text-sm sm:text-base text-muted-foreground">Stock management</p>
      </div>
      <StockLevels />
    </div>
  )
}

