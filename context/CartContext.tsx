"use client";

import {
  createContext,
  useContext,
  useReducer,
  useEffect,
  useState,
  useCallback,
  ReactNode,
} from "react";

// ── Types ──────────────────────────────────────────────────────────────────

export interface CartItem {
  id:          string;   // product_id + variant_label
  product_id:  string;
  slug:        string;
  name:        string;
  brand:       string;
  image:       string;
  price_lyd:   number;
  variant?:    string;
  quantity:    number;
}

interface CartState {
  items: CartItem[];
}

type CartAction =
  | { type: "ADD";      payload: Omit<CartItem, "id" | "quantity"> & { quantity?: number } }
  | { type: "REMOVE";   payload: { id: string } }
  | { type: "UPDATE";   payload: { id: string; quantity: number } }
  | { type: "CLEAR" }
  | { type: "HYDRATE";  payload: CartState };

// ── Reducer ────────────────────────────────────────────────────────────────

function cartId(product_id: string, variant?: string) {
  return variant ? `${product_id}__${variant}` : product_id;
}

function reducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case "ADD": {
      const { quantity = 1, variant, product_id, ...rest } = action.payload;
      const id = cartId(product_id, variant);
      const exists = state.items.find((i) => i.id === id);
      if (exists) {
        return {
          items: state.items.map((i) =>
            i.id === id ? { ...i, quantity: i.quantity + quantity } : i
          ),
        };
      }
      return { items: [...state.items, { id, product_id, variant, quantity, ...rest }] };
    }
    case "REMOVE":
      return { items: state.items.filter((i) => i.id !== action.payload.id) };
    case "UPDATE": {
      // Clamp to non-negative integer; 0 removes the item
      const qty = Math.max(0, Math.floor(Number(action.payload.quantity) || 0));
      return {
        items: state.items
          .map((i) => i.id === action.payload.id ? { ...i, quantity: qty } : i)
          .filter((i) => i.quantity > 0),
      };
    }
    case "CLEAR":
      return { items: [] };
    case "HYDRATE":
      return action.payload;
    default:
      return state;
  }
}

// ── Context ────────────────────────────────────────────────────────────────

interface CartContextValue {
  items:       CartItem[];
  count:       number;
  subtotal:    number;
  hydrated:    boolean;
  addItem:     (item: Omit<CartItem, "id" | "quantity"> & { quantity?: number }) => void;
  removeItem:  (id: string) => void;
  updateItem:  (id: string, quantity: number) => void;
  clearCart:   () => void;
  isInCart:    (product_id: string, variant?: string) => boolean;
}

const CartContext = createContext<CartContextValue | null>(null);

// ── Provider ────────────────────────────────────────────────────────────────

const STORAGE_KEY = "luxe_cart";

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, { items: [] });
  const [hydrated, setHydrated] = useState(false);

  // Hydrate from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) dispatch({ type: "HYDRATE", payload: JSON.parse(stored) });
    } catch {}
    setHydrated(true);
  }, []);

  // Persist to localStorage only after hydration (avoid overwriting on mount)
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
  }, [state, hydrated]);

  const addItem    = useCallback((item: Parameters<CartContextValue["addItem"]>[0]) =>
    dispatch({ type: "ADD", payload: item }), []);
  const removeItem = useCallback((id: string) =>
    dispatch({ type: "REMOVE", payload: { id } }), []);
  const updateItem = useCallback((id: string, quantity: number) =>
    dispatch({ type: "UPDATE", payload: { id, quantity } }), []);
  const clearCart  = useCallback(() => dispatch({ type: "CLEAR" }), []);
  const isInCart   = useCallback(
    (product_id: string, variant?: string) =>
      state.items.some((i) => i.id === cartId(product_id, variant)),
    [state.items]
  );

  const count    = state.items.reduce((s, i) => s + i.quantity, 0);
  const subtotal = state.items.reduce((s, i) => s + i.price_lyd * i.quantity, 0);

  return (
    <CartContext.Provider value={{ items: state.items, count, subtotal, hydrated, addItem, removeItem, updateItem, clearCart, isInCart }}>
      {children}
    </CartContext.Provider>
  );
}

// ── Hook ────────────────────────────────────────────────────────────────────

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
