import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface CartItem {
  _id: string;
  name: string;
  price: number;
  size?: string;
  quantity?: number;
  image?: string;
}

interface CartStore {
  cart: CartItem[];
  addToCart: (item: CartItem) => void;
  decreaseQuantity: (id: string, size?: string) => void;
  removeFromCart: (id: string, size?: string) => void;
  clearCart: () => void;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set) => ({
      cart: [],
      addToCart: (item) =>
        set((state) => {
          const itemSize = item.size || 'Standard';
          const itemQty = item.quantity || 1;

          const existingIndex = state.cart.findIndex(
            (i) => i._id === item._id && (i.size || 'Standard') === itemSize
          );

          if (existingIndex > -1) {
            const updatedCart = [...state.cart];
            updatedCart[existingIndex] = {
              ...updatedCart[existingIndex],
              quantity: (updatedCart[existingIndex].quantity || 1) + itemQty,
            };
            return { cart: updatedCart };
          }

          return {
            cart: [
              ...state.cart,
              { ...item, size: itemSize, quantity: itemQty },
            ],
          };
        }),

      decreaseQuantity: (id, size = 'Standard') =>
        set((state) => {
          const existingIndex = state.cart.findIndex(
            (i) => i._id === id && (i.size || 'Standard') === size
          );

          if (existingIndex === -1) return state;

          const currentQty = state.cart[existingIndex].quantity || 1;

          if (currentQty <= 1) {
            return {
              cart: state.cart.filter(
                (i) => !(i._id === id && (i.size || 'Standard') === size)
              ),
            };
          }

          const updatedCart = [...state.cart];
          updatedCart[existingIndex] = {
            ...updatedCart[existingIndex],
            quantity: currentQty - 1,
          };
          return { cart: updatedCart };
        }),

      removeFromCart: (id, size = 'Standard') =>
        set((state) => ({
          cart: state.cart.filter(
            (i) => !(i._id === id && (i.size || 'Standard') === size)
          ),
        })),

      clearCart: () => set({ cart: [] }),
    }),
    {
      name: 'royal-cart-storage',
    }
  )
);