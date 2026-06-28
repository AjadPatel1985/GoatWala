import type { LucideIcon } from "lucide-react";

export type Product = {
  id: number;
  name: string;
  concern: string;
  type: string;
  category: string;
  price: number;
  rating: number;
  featured?: boolean;
  isNewArrival?: boolean;
};

export type Combo = {
  id: number;
  title: string;
  price: number;
  savings: string;
  productIds: number[];
};

export type ApiModule = {
  title: string;
  icon: LucideIcon;
  endpoints: string[];
};

export type CartItem = {
  productId: number;
  name: string;
  qty: number;
  price: number;
};

export type Cart = {
  items: CartItem[];
  subtotal: number;
  shipping: number;
  total: number;
  freeDeliveryThreshold: number;
};

export type ProductFilter = {
  category?: string;
  concern?: string;
  type?: string;
  minPrice?: number;
  maxPrice?: number;
  search?: string;
};

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  rewardsPoints: number;
};

export type Order = {
  id: string;
  userId: string;
  amount: number;
  status: "Placed" | "Processing" | "Shipped" | "Delivered";
  createdAt: string;
};

export type PaymentInitiation = {
  amount: number;
  currency: "INR";
  provider: "Razorpay" | "Stripe" | "PayPal" | "COD";
};
