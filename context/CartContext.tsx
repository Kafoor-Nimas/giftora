"use client";

import React, {
  createContext,
  useContext,
  useSyncExternalStore,
} from "react";

import toast from "react-hot-toast";

export interface CartItem {
  key: string;
  productId: string;
  slug: string;
  name: string;
  image: string;
  price: number;
  quantity: number;
  size?: string;
  color?: string;
  customName?: string;
  customMessage?: string;
}

interface CartContextType {
  items: CartItem[];
  totalItems: number;
  subtotal: number;
  addToCart: (item: Omit<CartItem, "key">) => void;
  updateQuantity: (key: string, quantity: number) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextType | undefined>(
  undefined
);

const STORAGE_KEY = "giftora_cart";

const EMPTY_CART: CartItem[] = [];

let cartStore: CartItem[] = EMPTY_CART;

let initialized = false;

const listeners = new Set<() => void>();

// Subscribe to cart changes
function subscribe(callback: () => void) {
  listeners.add(callback);

  return () => {
    listeners.delete(callback);
  };
}

// Get current cart
function getSnapshot(): CartItem[] {
  if (!initialized && typeof window !== "undefined") {
    initialized = true;

    try {
      const saved = localStorage.getItem(STORAGE_KEY);

      if (saved) {
        const parsed = JSON.parse(saved);

        cartStore = Array.isArray(parsed)
          ? parsed
          : EMPTY_CART;
      }
    } catch {
      cartStore = EMPTY_CART;
    }
  }

  return cartStore;
}

// Server-side snapshot
function getServerSnapshot(): CartItem[] {
  return EMPTY_CART;
}

// Update cart and localStorage
function updateCart(
  updater: (previous: CartItem[]) => CartItem[]
) {
  cartStore = updater(getSnapshot());

  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(cartStore)
    );
  } catch {
    console.error("Failed to save cart");
  }

  listeners.forEach((listener) => listener());
}

export function CartProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const items = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  // Add product to cart
  const addToCart = (newItem: Omit<CartItem, "key">) => {
    const key = [
      newItem.productId,
      newItem.size || "",
      newItem.color || "",
      newItem.customName || "",
      newItem.customMessage || "",
    ].join("|");

    updateCart((prev) => {
      const existing = prev.find((i) => i.key === key);

      if (existing) {
        return prev.map((i) =>
          i.key === key
            ? {
                ...i,
                quantity: i.quantity + newItem.quantity,
              }
            : i
        );
      }

      return [...prev, { ...newItem, key }];
    });

    toast.success(`${newItem.name} added to bag`);
  };

  // Update product quantity
  const updateQuantity = (
    key: string,
    quantity: number
  ) => {
    if (quantity < 1) return;

    updateCart((prev) =>
      prev.map((i) =>
        i.key === key ? { ...i, quantity } : i
      )
    );
  };

  // Remove product
  const removeItem = (key: string) => {
    updateCart((prev) =>
      prev.filter((i) => i.key !== key)
    );
  };

  // Clear cart
  const clearCart = () => {
    updateCart(() => []);
  };

  // Calculate total quantity
  const totalItems = items.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  // Calculate subtotal
  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        items,
        totalItems,
        subtotal,
        addToCart,
        updateQuantity,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);

  if (!ctx) {
    throw new Error(
      "useCart must be used inside CartProvider"
    );
  }

  return ctx;
}