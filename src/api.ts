export const STATUSES = ["pending", "processing", "shipped", "delivered", "cancelled"] as const;
export type Status = (typeof STATUSES)[number];

export type Order = {
  id: number;
  customerName: string;
  item: string;
  quantity: number;
  status: Status;
  createdAt: string;
  updatedAt: string;
};

export type NewOrder = Pick<Order, "customerName" | "item" | "quantity">;

async function request<T>(path: string, method = "GET", body?: unknown): Promise<T> {
  const res = await fetch(`/api${path}`, {
    method,
    ...(body !== undefined && {
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),
  });
  if (!res.ok) {
    // A load balancer error page isn't JSON, so fall back to the status code.
    const error = await res.json().catch(() => null);
    throw new Error(error?.message ?? `The server returned an error (${res.status})`);
  }
  return res.json();
}

export const listOrders = () => request<Order[]>("/orders");
export const getOrder = (id: number) => request<Order>(`/orders/${id}`);
export const createOrder = (order: NewOrder) => request<Order>("/orders", "POST", order);
export const updateStatus = (id: number, status: Status) =>
  request<Order>(`/orders/${id}`, "PATCH", { status });
