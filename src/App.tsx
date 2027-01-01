import { type FormEvent, useCallback, useEffect, useState } from "react";
import { createOrder, getOrder, listOrders, type Order, STATUSES, type Status, updateStatus } from "./api";

const message = (err: unknown) => (err instanceof Error ? err.message : "Something went wrong");
const date = (iso: string) =>
  new Date(iso).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });

// The open order lives in the URL (#/orders/12), so a refresh keeps it open.
const orderIdFromUrl = () => Number(location.hash.match(/^#\/orders\/(\d+)$/)?.[1]) || null;

export function App() {
  const [orderId, setOrderId] = useState(orderIdFromUrl);

  useEffect(() => {
    const onChange = () => setOrderId(orderIdFromUrl());
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);

  return (
    <>
      <header>
        <a href="#/">OrderTrail</a>
      </header>
      <main>{orderId ? <OrderPage key={orderId} id={orderId} /> : <OrdersPage />}</main>
    </>
  );
}

function OrdersPage() {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      setOrders(await listOrders());
      setError("");
    } catch (err) {
      setError(message(err));
    }
  }, []);

  useEffect(() => void load(), [load]);

  return (
    <>
      <h1>Orders</h1>
      <NewOrderForm onCreated={load} />
      {error && (
        <p className="error" role="alert">
          Couldn't load orders: {error} <button onClick={load}>Try again</button>
        </p>
      )}
      {!orders && !error && <p>Loading orders…</p>}
      {orders?.length === 0 && <p>No orders yet. Add the first one above.</p>}
      {orders && orders.length > 0 && (
        <div className="scroll">
          <table>
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Item</th>
                <th className="number">Quantity</th>
                <th>Status</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <td>
                    <a href={`#/orders/${order.id}`}>#{order.id}</a>
                  </td>
                  <td>{order.customerName}</td>
                  <td>{order.item}</td>
                  <td className="number">{order.quantity}</td>
                  <td>
                    <span className={`status ${order.status}`}>{order.status}</span>
                  </td>
                  <td>{date(order.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

function NewOrderForm({ onCreated }: { onCreated: () => Promise<void> }) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setSaving(true);
    setError("");
    try {
      await createOrder({
        customerName: String(data.get("customerName")),
        item: String(data.get("item")),
        quantity: Number(data.get("quantity")),
      });
      form.reset();
      await onCreated();
    } catch (err) {
      setError(message(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit}>
      <label>
        Customer
        <input name="customerName" required maxLength={200} pattern=".*\S.*" title="Enter some text" />
      </label>
      <label>
        Item
        <input name="item" required maxLength={200} pattern=".*\S.*" title="Enter some text" />
      </label>
      <label className="quantity">
        Quantity
        <input name="quantity" type="number" required min={1} max={10000} defaultValue={1} />
      </label>
      <button disabled={saving}>{saving ? "Adding…" : "Add order"}</button>
      {error && (
        <p className="error" role="alert">
          Couldn't add the order: {error}
        </p>
      )}
    </form>
  );
}

function OrderPage({ id }: { id: number }) {
  const [order, setOrder] = useState<Order | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    getOrder(id).then(setOrder, (err) => setError(message(err)));
  }, [id]);

  async function changeStatus(status: Status) {
    setSaving(true);
    setError("");
    try {
      setOrder(await updateStatus(id, status));
    } catch (err) {
      setError(message(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <a href="#/">All orders</a>
      <h1>Order #{id}</h1>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {!order && !error && <p>Loading order…</p>}
      {order && (
        <dl>
          <dt>Customer</dt>
          <dd>{order.customerName}</dd>
          <dt>Item</dt>
          <dd>{order.item}</dd>
          <dt>Quantity</dt>
          <dd>{order.quantity}</dd>
          <dt>
            <label htmlFor="status">Status</label>
          </dt>
          <dd>
            <select
              id="status"
              value={order.status}
              disabled={saving}
              onChange={(event) => changeStatus(event.target.value as Status)}
            >
              {STATUSES.map((status) => (
                <option key={status}>{status}</option>
              ))}
            </select>
          </dd>
          <dt>Created</dt>
          <dd>{date(order.createdAt)}</dd>
          <dt>Last updated</dt>
          <dd>{date(order.updatedAt)}</dd>
        </dl>
      )}
    </>
  );
}
