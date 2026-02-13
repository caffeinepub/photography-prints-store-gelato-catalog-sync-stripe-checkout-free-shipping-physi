import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Print, PrintSize } from '../backend';

export type CartItem = {
  product: Print;
  selectedSize: PrintSize;
  quantity: number;
};

type CartStore = {
  items: CartItem[];
  addItem: (product: Print, size: PrintSize, quantity: number) => void;
  removeItem: (productId: string, sizeName: string) => void;
  updateQuantity: (productId: string, sizeName: string, quantity: number) => void;
  clearCart: () => void;
  getTotalItems: () => number;
  getTotalPrice: () => number;
};

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (product, size, quantity) => {
        set((state) => {
          const existingIndex = state.items.findIndex(
            (item) => item.product.id === product.id && item.selectedSize.name === size.name
          );
          if (existingIndex >= 0) {
            const newItems = [...state.items];
            newItems[existingIndex].quantity += quantity;
            return { items: newItems };
          }
          return { items: [...state.items, { product, selectedSize: size, quantity }] };
        });
      },
      removeItem: (productId, sizeName) => {
        set((state) => ({
          items: state.items.filter(
            (item) => !(item.product.id === productId && item.selectedSize.name === sizeName)
          ),
        }));
      },
      updateQuantity: (productId, sizeName, quantity) => {
        set((state) => ({
          items: state.items.map((item) =>
            item.product.id === productId && item.selectedSize.name === sizeName
              ? { ...item, quantity: Math.max(1, quantity) }
              : item
          ),
        }));
      },
      clearCart: () => set({ items: [] }),
      getTotalItems: () => {
        return get().items.reduce((sum, item) => sum + item.quantity, 0);
      },
      getTotalPrice: () => {
        return get().items.reduce((sum, item) => sum + Number(item.selectedSize.priceCents) * item.quantity, 0);
      },
    }),
    {
      name: 'cart-storage',
    }
  )
);
