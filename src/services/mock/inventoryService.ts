import { faker } from '@faker-js/faker'

export interface InventoryItem {
  id: string
  name: string
  category: string
  currentStock: number
  minStock: number
  maxStock: number
  unit: string
  unitPrice: number
  supplier: string
  expiryDate?: Date
  batchNumber?: string
  location: string
  lastRestocked?: Date
  status?: 'In Stock' | 'Low Stock' | 'Ordered' | 'Receiving'
}

let cachedInventory: InventoryItem[] | null = null

export function generateMockInventory(count: number = 200): InventoryItem[] {
  if (cachedInventory) {
    return cachedInventory
  }

  const items: InventoryItem[] = []
  const categories = ['Medication', 'Medical Supplies', 'Surgical Equipment', 'Diagnostic Equipment', 'Consumables']
  const medications = [
    'Paracetamol 500mg', 'Amoxicillin 250mg', 'Metformin 500mg', 'Amlodipine 5mg',
    'Atorvastatin 20mg', 'Omeprazole 20mg', 'Azithromycin 500mg', 'Ciprofloxacin 500mg',
    'Doxycycline 100mg', 'Ibuprofen 400mg', 'Cetirizine 10mg', 'Montelukast 10mg',
    'Insulin Glargine', 'Warfarin 5mg', 'Aspirin 75mg', 'Clopidogrel 75mg'
  ]
  const supplies = [
    'Syringes 5ml', 'Syringes 10ml', 'Needles 21G', 'Needles 23G',
    'Gloves (Disposable)', 'Masks (Surgical)', 'Gauze Pads', 'Bandages',
    'IV Cannula 18G', 'IV Cannula 20G', 'Catheters', 'Dressings'
  ]

  for (let i = 0; i < count; i++) {
    const category = faker.helpers.arrayElement(categories)
    const name = category === 'Medication'
      ? faker.helpers.arrayElement(medications)
      : category === 'Medical Supplies'
        ? faker.helpers.arrayElement(supplies)
        : faker.commerce.productName()

    const minStock = faker.number.int({ min: 50, max: 200 })
    const maxStock = minStock * 5
    const currentStock = faker.number.int({ min: 0, max: maxStock })

    const status: InventoryItem['status'] =
      currentStock < minStock ? 'Low Stock' : 'In Stock'

    items.push({
      id: `INV-${String(i + 1).padStart(6, '0')}`,
      name,
      category,
      currentStock,
      minStock,
      maxStock,
      unit: category === 'Medication' ? 'Tablets' : 'Pieces',
      unitPrice: faker.number.float({ min: 10, max: 5000, fractionDigits: 2 }),
      supplier: faker.company.name(),
      expiryDate: faker.helpers.maybe(() => faker.date.future({ years: 2 }), { probability: 0.6 }),
      batchNumber: faker.helpers.maybe(() => faker.string.alphanumeric(8).toUpperCase(), { probability: 0.7 }),
      location: `Store-${faker.number.int({ min: 1, max: 5 })}`,
      lastRestocked: faker.date.recent({ days: 60 }),
      status,
    })
  }

  cachedInventory = items
  return items
}

export function getMockInventory(): InventoryItem[] {
  if (!cachedInventory) {
    cachedInventory = generateMockInventory()
  }
  return cachedInventory || []
}

export function getLowStockItems(): InventoryItem[] {
  return getMockInventory().filter(item => item.currentStock < item.minStock)
}

export function getInventoryByCategory(category: string): InventoryItem[] {
  return getMockInventory().filter(item => item.category === category)
}

export function clearInventoryCache(): void {
  cachedInventory = null
}

// Reorder logic: mark item as ordered, then simulate receiving stock
export function reorderInventoryItem(id: string): InventoryItem | undefined {
  if (!cachedInventory) {
    cachedInventory = generateMockInventory()
  }
  const item = cachedInventory?.find((inv) => inv.id === id)
  if (!item) return undefined

  // Mark as ordered
  item.status = 'Ordered'

  // Simulate receiving stock after a delay (handled in component via setTimeout)
  return item
}

// Complete receiving for an item (simulate PO delivered)
export function receiveInventoryItem(id: string): InventoryItem | undefined {
  if (!cachedInventory) {
    cachedInventory = generateMockInventory()
  }
  const item = cachedInventory?.find((inv) => inv.id === id)
  if (!item) return undefined

  const restockAmount = Math.max(item.minStock * 2, item.currentStock + item.minStock) // bring above min
  item.currentStock = Math.min(restockAmount, item.maxStock)
  item.status = 'In Stock'
  item.lastRestocked = new Date()

  return item
}

export function deductStockByName(medicationName: string, quantity: number): boolean {
  if (!cachedInventory) {
    cachedInventory = generateMockInventory()
  }

  // Find item by name (fuzzy match or exact)
  const item = cachedInventory.find(i => i.name.toLowerCase() === medicationName.toLowerCase())

  if (!item) {
    console.warn(`Inventory item not found for: ${medicationName}`)
    return false // Item doesn't exist in inventory system
  }

  if (item.currentStock < quantity) {
    console.warn(`Insufficient stock for: ${medicationName}. Required: ${quantity}, Available: ${item.currentStock}`)
    return false
  }

  // Deduct stock
  item.currentStock -= quantity

  // Update status based on new stock level
  if (item.currentStock < item.minStock) {
    item.status = 'Low Stock'
  }

  return true
}

export function getAvailableStock(medicationName: string): number {
  if (!cachedInventory) {
    cachedInventory = generateMockInventory()
  }

  const item = cachedInventory.find(i => i.name.toLowerCase() === medicationName.toLowerCase())

  if (!item) {
    return 0 // Item not found
  }

  return item.currentStock
}

