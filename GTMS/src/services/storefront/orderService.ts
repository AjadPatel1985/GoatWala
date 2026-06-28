import type { Order } from "@/types/storefront";

const orders: Order[] = [
  { id: "ORD-1001", userId: "u_1", amount: 1167, status: "Shipped", createdAt: "2026-04-10T11:00:00.000Z" },
  { id: "ORD-1002", userId: "u_1", amount: 560, status: "Processing", createdAt: "2026-04-15T10:30:00.000Z" },
];

const delay = async () => new Promise((resolve) => setTimeout(resolve, 120));

export const createOrder = async (payload: { userId: string; amount: number }): Promise<Order> => {
  await delay();
  const order: Order = {
    id: `ORD-${Date.now()}`,
    userId: payload.userId,
    amount: payload.amount,
    status: "Placed",
    createdAt: new Date().toISOString(),
  };
  orders.unshift(order);
  return order;
};

export const getOrderById = async (id: string): Promise<Order | null> => {
  await delay();
  return orders.find((order) => order.id === id) ?? null;
};

export const getOrdersByUserId = async (userId: string): Promise<Order[]> => {
  await delay();
  return orders.filter((order) => order.userId === userId);
};

export const updateOrderStatus = async (
  id: string,
  status: Order["status"],
): Promise<Order | null> => {
  await delay();
  const order = orders.find((item) => item.id === id);
  if (!order) return null;
  order.status = status;
  return order;
};
