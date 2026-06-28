import { CreditCard, Package, Search, ShoppingCart, User } from "lucide-react";
import type { ApiModule, Combo, Product } from "@/types/storefront";

export const concerns = [
  "Diabetic Wellness",
  "Digestive Wellness",
  "Skin Wellness",
  "Cardiac Wellness",
  "Women Wellness",
  "Immunity Wellness",
];

export const productTypes = ["Juice", "Powder", "Tablet", "Oil", "Churna", "Guggul"];

export const categories = ["Featured", "New Arrivals", "Combos", "Best Sellers"];

export const products: Product[] = [
  { id: 1, name: "Diabic Care Juice", concern: "Diabetic Wellness", type: "Juice", category: "Featured", price: 457, rating: 4.7, featured: true, isNewArrival: false },
  { id: 2, name: "She Care Juice", concern: "Women Wellness", type: "Juice", category: "Featured", price: 541, rating: 4.8, featured: true, isNewArrival: false },
  { id: 3, name: "Cholesterol Care Juice", concern: "Cardiac Wellness", type: "Juice", category: "Best Sellers", price: 560, rating: 4.6, featured: true, isNewArrival: false },
  { id: 4, name: "Freshoeaze Powder", concern: "Digestive Wellness", type: "Powder", category: "New Arrivals", price: 253, rating: 4.5, featured: false, isNewArrival: true },
  { id: 5, name: "Skin Glow Herbal Oil", concern: "Skin Wellness", type: "Oil", category: "New Arrivals", price: 399, rating: 4.4, featured: false, isNewArrival: true },
  { id: 6, name: "Immunity Booster Tablet", concern: "Immunity Wellness", type: "Tablet", category: "Best Sellers", price: 320, rating: 4.6, featured: false, isNewArrival: false },
];

export const combos: Combo[] = [
  { id: 1, title: "Diabic + Cardiac Combo", price: 991, savings: "Save Rs 30", productIds: [1, 3] },
  { id: 2, title: "Weight Management Combo", price: 654, savings: "Save Rs 30", productIds: [2, 4] },
  { id: 3, title: "Digestive Relief Combo", price: 869, savings: "Save Rs 30", productIds: [4, 5] },
];

export const apiModules: ApiModule[] = [
  {
    title: "Product Catalog",
    icon: Search,
    endpoints: [
      "GET /products?category=&concern=&type=&price=&search=",
      "GET /products/:id",
      "GET /categories",
      "GET /concerns",
      "GET /combos",
    ],
  },
  {
    title: "Cart and Checkout",
    icon: ShoppingCart,
    endpoints: ["POST /cart/add", "GET /cart", "PUT /cart/update", "DELETE /cart/remove", "POST /checkout"],
  },
  {
    title: "User Account",
    icon: User,
    endpoints: ["POST /auth/register", "POST /auth/login", "GET /auth/user", "PUT /auth/update", "POST /auth/logout"],
  },
  {
    title: "Order Management",
    icon: Package,
    endpoints: ["POST /orders", "GET /orders/:id", "GET /orders/user/:id", "PUT /orders/:id/status (Admin only)"],
  },
  {
    title: "Payments",
    icon: CreditCard,
    endpoints: ["POST /payment/initiate", "POST /payment/verify", "POST /payment/webhook"],
  },
];
