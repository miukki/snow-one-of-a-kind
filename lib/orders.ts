import { promises as fs } from "node:fs";
import path from "node:path";

export interface ShippingDetails {
  name: string;
  email: string;
  line1: string;
  line2?: string;
  city: string;
  region?: string;
  postcode: string;
  country: string;
}

export interface Order {
  reference: string;
  itemId: string;
  label: string;
  amountSol: number;
  createdAt: number;
  status: "pending" | "confirmed";
  shipping: ShippingDetails;
  /** Wallet that actually paid, read from chain at verification time. */
  payer?: string;
  signature?: string;
  confirmedAt?: number;
}

const DATA_DIR = path.join(process.cwd(), "data");
const ORDERS_FILE = path.join(DATA_DIR, "orders.json");

async function readAll(): Promise<Order[]> {
  try {
    const raw = await fs.readFile(ORDERS_FILE, "utf8");
    return JSON.parse(raw) as Order[];
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
}

/**
 * Writes via temp file + rename so a crash mid-write can't truncate the
 * existing orders file. Paid orders carry shipping addresses we cannot
 * reconstruct, so a corrupted store means an unshippable order.
 */
async function writeAll(orders: Order[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tmp = `${ORDERS_FILE}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(orders, null, 2), "utf8");
  await fs.rename(tmp, ORDERS_FILE);
}

export async function createOrder(order: Order): Promise<void> {
  const orders = await readAll();
  orders.push(order);
  await writeAll(orders);
}

export async function getOrder(reference: string): Promise<Order | undefined> {
  const orders = await readAll();
  return orders.find((o) => o.reference === reference);
}

export async function listOrders(): Promise<Order[]> {
  const orders = await readAll();
  return orders.sort((a, b) => b.createdAt - a.createdAt);
}

export async function markConfirmed(
  reference: string,
  signature: string,
  payer: string | undefined
): Promise<void> {
  const orders = await readAll();
  const order = orders.find((o) => o.reference === reference);
  if (!order) return;
  order.status = "confirmed";
  order.signature = signature;
  order.payer = payer;
  order.confirmedAt = Date.now();
  await writeAll(orders);
}
