import { findCheapestInCategory, getPrice } from './catalog.js';

export const DISCOUNT_RATE = 0.05;

export function buildRetentionOffer(catalog, currentItem, region) {
  const cheapest = findCheapestInCategory(catalog, currentItem.category, region);
  const currentPrice = getPrice(currentItem, region);

  if (cheapest && cheapest.id !== currentItem.id) {
    return {
      type: 'alternative',
      item: cheapest,
      originalPrice: getPrice(cheapest, region),
      finalPrice: getPrice(cheapest, region),
      discount: 0,
      reason: `В категории "${currentItem.category}" есть более дешёвый аналог.`,
    };
  }

  const finalPrice = round2(currentPrice * (1 - DISCOUNT_RATE));
  return {
    type: 'discount',
    item: currentItem,
    originalPrice: currentPrice,
    finalPrice,
    discount: DISCOUNT_RATE,
    reason: `Выбранный товар — самый дешёвый в категории "${currentItem.category}". Предлагаем скидку ${DISCOUNT_RATE * 100}%.`,
  };
}

function round2(n) {
  return Math.round(n * 100) / 100;
}
