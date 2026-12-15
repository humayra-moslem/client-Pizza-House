export type Role = "user" | "vendor" | "admin";
export type ProductStatus = "pending" | "approved" | "rejected";
export type OrderStatus = "pending" | "accepted" | "cancelled" | "completed";

export interface Product {
  _id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  vendorId: string;
  vendorName?: string;
  vendorEmail?: string;
  status: ProductStatus;
  createdAt: string;
  updatedAt?: string;
}

export interface Order {
  _id: string;
  customerId: string;
  customerName?: string;
  customerEmail?: string;
  vendorId: string;
  vendorName?: string;
  vendorEmail?: string;
  productId: string;
  productName: string;
  productImage: string;
  price: number;
  quantity: number;
  totalAmount: number;
  status: OrderStatus;
  createdAt: string;
  updatedAt?: string;
}

export interface AppUser {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role: Role;
  premium: boolean;
  createdAt?: string;
}

export interface Payment {
  _id: string;
  userId: string;
  userEmail: string;
  userName?: string | null;
  stripeSessionId: string;
  stripePaymentIntentId?: string | null;
  priceId: string;
  amount: number;
  currency: string;
  status: string;
  premiumActive?: boolean;
  createdAt: string;
  verifiedAt?: string;
}

export const CATEGORIES = [
  "Pepperoni Pizza",
  "Margherita",
  "Sicilian",
  "Veggie Pizza",
  "Meat Lovers",
] as const;
