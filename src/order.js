import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { randomUUID } from 'node:crypto';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ORDERS_DIR = path.join(__dirname, '..', 'orders');

export function buildOrder({ region, item, quantity, unitPrice, discount = 0 }) {
  const total = Math.round(unitPrice * quantity * 100) / 100;
  return {
    id: randomUUID(),
    createdAt: new Date().toISOString(),
    region: { code: region.code, name: region.name },
    item: {
      id: item.id,
      name: item.name,
      category: item.category,
      unit: item.unit,
    },
    quantity,
    unitPrice,
    discount,
    total,
    currency: 'RUB',
  };
}

export async function saveOrder(order) {
  await mkdir(ORDERS_DIR, { recursive: true });
  const filename = `order-${order.id}.json`;
  const filepath = path.join(ORDERS_DIR, filename);
  await writeFile(filepath, JSON.stringify(order, null, 2), 'utf8');
  return filepath;
}
