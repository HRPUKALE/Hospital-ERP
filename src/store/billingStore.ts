import { create } from 'zustand'
import { BillingItem, Invoice } from '@/types/billing'

interface BillingState {
  cart: BillingItem[]
  currentInvoice: Invoice | null
  addToCart: (item: BillingItem) => void
  removeFromCart: (itemId: string) => void
  clearCart: () => void
  setCurrentInvoice: (invoice: Invoice | null) => void
}

export const useBillingStore = create<BillingState>((set) => ({
  cart: [],
  currentInvoice: null,

  addToCart: (item) =>
    set((state) => ({
      cart: [...state.cart, item],
    })),

  removeFromCart: (itemId) =>
    set((state) => ({
      cart: state.cart.filter((item) => item.id !== itemId),
    })),

  clearCart: () => set({ cart: [] }),

  setCurrentInvoice: (invoice) => set({ currentInvoice: invoice }),
}))

