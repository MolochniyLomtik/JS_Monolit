import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CATALOG_PATH = path.join(__dirname, '..', 'data', 'catalog.json');

export async function loadCatalog() {
  const raw = await readFile(CATALOG_PATH, 'utf8');
  const catalog = JSON.parse(raw);
  validateCatalog(catalog);
  return catalog;
}

function validateCatalog(catalog) {
  if (!Array.isArray(catalog.regions) || catalog.regions.length === 0) {
    throw new Error('Каталог: список регионов пуст или отсутствует');
  }
  if (!Array.isArray(catalog.items) || catalog.items.length === 0) {
    throw new Error('Каталог: список товаров пуст или отсутствует');
  }
  for (const item of catalog.items) {
    if (!item.id || !item.name || !item.category || !item.prices) {
      throw new Error(`Каталог: некорректная запись товара: ${JSON.stringify(item)}`);
    }
  }
}

export function getPrice(item, region) {
  const price = item.prices[region.priceKey];
  if (typeof price !== 'number') {
    throw new Error(
      `Для товара "${item.name}" не задана цена в регионе ${region.name}`
    );
  }
  return price;
}

export function getItemsByCategory(catalog, category) {
  return catalog.items.filter((item) => item.category === category);
}

export function findCheapestInCategory(catalog, category, region) {
  const items = getItemsByCategory(catalog, category);
  if (items.length === 0) return null;
  return items.reduce((cheapest, item) => {
    return getPrice(item, region) < getPrice(cheapest, region) ? item : cheapest;
  });
}
