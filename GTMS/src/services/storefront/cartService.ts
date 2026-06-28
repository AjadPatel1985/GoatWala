import type { Cart, CartItem } from "@/types/storefront";

let cartItems: CartItem[] = [
  { productId: 1, name: "Diabic Care Juice", qty: 2, price: 457 },
  { productId: 4, name: "Freshoeaze Powder", qty: 1, price: 253 },
];

const FREE_DELIVERY_THRESHOLD = 399;
const SHIPPING_CHARGE = 49;

const toCart = (items: CartItem[]): Cart => {
  const subtotal = items.reduce((sum, item) => sum + item.qty * item.price, 0);
  const shipping = subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : SHIPPING_CHARGE;
  return {
    items,
    subtotal,
    shipping,
    total: subtotal + shipping,
    freeDeliveryThreshold: FREE_DELIVERY_THRESHOLD,
  };
};

const delay = async () => new Promise((resolve) => setTimeout(resolve, 120));

export const addToCart = async (item: Omit<CartItem, "qty"> & { qty?: number }): Promise<Cart> => {
  await delay();
  const qty = item.qty ?? 1;
  const existing = cartItems.find((cartItem) => cartItem.productId === item.productId);

  if (existing) {
    existing.qty += qty;
  } else {
    cartItems = [...cartItems, { ...item, qty }];
  }

  return toCart(cartItems);
};

export const getCart = async (): Promise<Cart> => {
  await delay();
  return toCart(cartItems);
};

export const updateCartItem = async (productId: number, qty: number): Promise<Cart> => {
  await delay();
  cartItems = cartItems.map((item) => (item.productId === productId ? { ...item, qty: Math.max(qty, 1) } : item));
  return toCart(cartItems);
};

export const removeCartItem = async (productId: number): Promise<Cart> => {
  await delay();
  cartItems = cartItems.filter((item) => item.productId !== productId);
  return toCart(cartItems);
};

export const checkout = async (payload: {
  shippingAddress: string;
  paymentMode: "Online" | "COD";
}): Promise<{ orderId: string; total: number; message: string }> => {
  await delay();
  const currentCart = toCart(cartItems);

  return {
    orderId: `ORD-${Date.now()}`,
    total: currentCart.total,
    message: `Checkout successful for ${payload.paymentMode}. Ship to: ${payload.shippingAddress}`,
  };
};
