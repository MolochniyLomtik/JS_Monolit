import { loadCatalog, getPrice } from './catalog.js';
import { ask, askNumberInRange, askYesNo, askPositiveInt, closePrompts } from './prompts.js';
import { buildRetentionOffer } from './retention.js';
import { buildOrder, saveOrder } from './order.js';

function printHeader(title) {
  console.log('\n' + '='.repeat(60));
  console.log(title);
  console.log('='.repeat(60));
}

function printRegions(regions) {
  printHeader('Выберите регион');
  regions.forEach((r, i) => {
    console.log(`  ${i + 1}. ${r.name} (${r.code})`);
  });
}

function printItems(items, region) {
  printHeader(`Каталог материалов — ${region.name}`);
  items.forEach((item, i) => {
    const price = getPrice(item, region);
    console.log(
      `  ${String(i + 1).padStart(2)}. [${item.category}] ${item.name} — ${price} ₽ / ${item.unit}`
    );
  });
}

function printOrderPreview({ region, item, quantity, unitPrice, discount }) {
  const total = Math.round(unitPrice * quantity * 100) / 100;
  printHeader('Ваш заказ');
  console.log(`  Регион:      ${region.name}`);
  console.log(`  Товар:       ${item.name}`);
  console.log(`  Категория:   ${item.category}`);
  console.log(`  Количество:  ${quantity} ${item.unit}`);
  console.log(`  Цена за ед.: ${unitPrice} ₽`);
  if (discount > 0) {
    console.log(`  Скидка:      ${Math.round(discount * 100)}%`);
  }
  console.log(`  Итого:       ${total} ₽`);
}

async function selectRegion(catalog) {
  printRegions(catalog.regions);
  const choice = await askNumberInRange(
    `Введите номер региона (1-${catalog.regions.length}): `,
    1,
    catalog.regions.length
  );
  return catalog.regions[choice - 1];
}

async function selectItem(catalog, region) {
  printItems(catalog.items, region);
  const choice = await askNumberInRange(
    `Введите номер товара (1-${catalog.items.length}): `,
    1,
    catalog.items.length
  );
  return catalog.items[choice - 1];
}

async function main() {
  console.log('Заявка на строительные материалы');

  const catalog = await loadCatalog();
  const region = await selectRegion(catalog);
  const item = await selectItem(catalog, region);
  const quantity = await askPositiveInt(
    `Введите количество (по умолчанию 1): `,
    1
  );

  const unitPrice = getPrice(item, region);
  printOrderPreview({ region, item, quantity, unitPrice, discount: 0 });

  const confirmed = await askYesNo('Оформляем заявку? (y/n): ');

  let finalItem = item;
  let finalPrice = unitPrice;
  let finalDiscount = 0;
  let shouldSave = confirmed;

  if (!confirmed) {
    const offer = buildRetentionOffer(catalog, item, region);

    printHeader('Специальное предложение');
    console.log(`  ${offer.reason}`);
    if (offer.type === 'alternative') {
      console.log(
        `  Аналог: ${offer.item.name} — ${offer.finalPrice} ₽ / ${offer.item.unit}`
      );
    } else {
      console.log(
        `  Цена со скидкой: ${offer.finalPrice} ₽ (было ${offer.originalPrice} ₽)`
      );
    }

    finalItem = offer.item;
    finalPrice = offer.finalPrice;
    finalDiscount = offer.discount;

    printOrderPreview({
      region,
      item: finalItem,
      quantity,
      unitPrice: finalPrice,
      discount: finalDiscount,
    });

    shouldSave = await askYesNo('Оформляем заявку с этим предложением? (y/n): ');
  }

  if (!shouldSave) {
    console.log('\nЗаявка не оформлена. До свидания!');
    return;
  }

  const order = buildOrder({
    region,
    item: finalItem,
    quantity,
    unitPrice: finalPrice,
    discount: finalDiscount,
  });
  const filepath = await saveOrder(order);

  printHeader('Заявка оформлена');
  console.log(`  Номер заявки: ${order.id}`);
  console.log(`  Сохранено в:  ${filepath}`);
}

main()
  .catch((err) => {
    console.error('\nОшибка:', err.message);
    process.exitCode = 1;
  })
  .finally(() => {
    closePrompts();
  });
