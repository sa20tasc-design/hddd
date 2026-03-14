import { create } from 'zustand';

// Simple storage implementation that works on web
const createStorage = () => {
  if (typeof window !== 'undefined') {
    return {
      getItem: async (key: string) => {
        try {
          return localStorage.getItem(key);
        } catch {
          return null;
        }
      },
      setItem: async (key: string, value: string) => {
        try {
          localStorage.setItem(key, value);
        } catch {
          // Ignore errors
        }
      },
      removeItem: async (key: string) => {
        try {
          localStorage.removeItem(key);
        } catch {
          // Ignore errors
        }
      }
    };
  }
  
  // Fallback for non-web environments
  return {
    getItem: async () => null,
    setItem: async () => {},
    removeItem: async () => {}
  };
};

const storage = createStorage();

interface CartItem {
  product_id: string;
  title: string;
  brand?: string;
  price: number;
  quantity: number;
  thumbnails?: any[];
  model_number?: string;
  rating?: number;
  reviews?: number;
  upc?: string;
}

interface Store {
  id: number;
  name: string;
  address: string;
  phone: string;
  store_number: string;
  rating?: number;
  reviews?: number;
  distance?: string;
}

interface CartStore {
  cart: CartItem[];
  selectedStore: Store | null;
  addToCart: (product: any) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  setSelectedStore: (store: Store | null) => void;
  cartCount: number;
  cartTotal: number;
  loadCart: () => Promise<void>;
}

const CART_STORAGE_KEY = '@tool_depot_cart';
const STORE_STORAGE_KEY = '@tool_depot_store';

export const useCart = create<CartStore>((set, get) => ({
  cart: [],
  selectedStore: null,
  cartCount: 0,
  cartTotal: 0,

  loadCart: async () => {
    try {
      // For web platform, use localStorage directly if AsyncStorage fails
      let cartData = null;
      let storeData = null;
      
      try {
        cartData = await storage.getItem(CART_STORAGE_KEY);
        storeData = await storage.getItem(STORE_STORAGE_KEY);
      } catch (error) {
        console.warn('Storage error, trying localStorage fallback:', error);
        if (typeof window !== 'undefined') {
          cartData = localStorage.getItem(CART_STORAGE_KEY);
          storeData = localStorage.getItem(STORE_STORAGE_KEY);
        }
      }
      
      if (cartData) {
        const cart = JSON.parse(cartData);
        const cartCount = cart.reduce((sum: number, item: CartItem) => sum + item.quantity, 0);
        const cartTotal = cart.reduce((sum: number, item: CartItem) => sum + item.price * item.quantity, 0);
        set({ cart, cartCount, cartTotal });
      }
      
      if (storeData) {
        set({ selectedStore: JSON.parse(storeData) });
      }
    } catch (error) {
      console.error('Error loading cart:', error);
      // Initialize with empty cart on error
      set({ cart: [], cartCount: 0, cartTotal: 0, selectedStore: null });
    }
  },

  addToCart: async (product: any) => {
    const state = get();
    const existing = state.cart.find((item) => item.product_id === product.product_id);

    let newCart;
    if (existing) {
      newCart = state.cart.map((item) =>
        item.product_id === product.product_id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      );
    } else {
      newCart = [...state.cart, { ...product, quantity: 1 }];
    }

    const cartCount = newCart.reduce((sum, item) => sum + item.quantity, 0);
    const cartTotal = newCart.reduce((sum, item) => sum + item.price * item.quantity, 0);

    set({ cart: newCart, cartCount, cartTotal });
    await storage.setItem(CART_STORAGE_KEY, JSON.stringify(newCart));
  },

  removeFromCart: async (productId: string) => {
    const state = get();
    const newCart = state.cart.filter((item) => item.product_id !== productId);
    const cartCount = newCart.reduce((sum, item) => sum + item.quantity, 0);
    const cartTotal = newCart.reduce((sum, item) => sum + item.price * item.quantity, 0);

    set({ cart: newCart, cartCount, cartTotal });
    await storage.setItem(CART_STORAGE_KEY, JSON.stringify(newCart));
  },

  updateQuantity: async (productId: string, quantity: number) => {
    const state = get();
    if (quantity <= 0) {
      return state.removeFromCart(productId);
    }

    const newCart = state.cart.map((item) =>
      item.product_id === productId ? { ...item, quantity } : item
    );
    const cartCount = newCart.reduce((sum, item) => sum + item.quantity, 0);
    const cartTotal = newCart.reduce((sum, item) => sum + item.price * item.quantity, 0);

    set({ cart: newCart, cartCount, cartTotal });
    await storage.setItem(CART_STORAGE_KEY, JSON.stringify(newCart));
  },

  clearCart: async () => {
    set({ cart: [], cartCount: 0, cartTotal: 0 });
    await storage.removeItem(CART_STORAGE_KEY);
  },

  setSelectedStore: async (store: Store | null) => {
    set({ selectedStore: store });
    if (store) {
      await storage.setItem(STORE_STORAGE_KEY, JSON.stringify(store));
    } else {
      await storage.removeItem(STORE_STORAGE_KEY);
    }
  },
}));
