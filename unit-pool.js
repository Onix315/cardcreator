const POOL_KEY = "hextactics-unit-pool-v1";

/** A4 at 96 CSS px per inch */
export const A4_WIDTH = 794;
export const A4_HEIGHT = 1123;

/** Card print size: 63mm × 126mm ≈ 238 × 476 px at 96dpi */
export const CARD_PRINT_WIDTH = 238;
export const CARD_PRINT_HEIGHT = 476;

export const POOL_LAYOUT = {
  cols: 3,
  rows: 2,
  marginX: 28,
  marginY: 36,
  gapX: 12,
  gapY: 14,
};

export function loadPool() {
  try {
    const raw = localStorage.getItem(POOL_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function savePool(items) {
  localStorage.setItem(POOL_KEY, JSON.stringify(items));
}

export function addToPool(cardData, title) {
  const items = loadPool();
  const item = {
    id: crypto.randomUUID(),
    title: title || cardData.title || "Карта",
    data: { ...cardData },
    addedAt: Date.now(),
  };
  items.push(item);
  savePool(items);
  return item;
}

export function removeFromPool(id) {
  const items = loadPool().filter((item) => item.id !== id);
  savePool(items);
}

export function getPoolItem(id) {
  return loadPool().find((item) => item.id === id) ?? null;
}

export function clearPool() {
  savePool([]);
}

export function computeCardSlots(count) {
  const { cols, rows, marginX, marginY, gapX, gapY } = POOL_LAYOUT;
  const slots = [];
  const cellW = (A4_WIDTH - marginX * 2 - gapX * (cols - 1)) / cols;
  const cellH = (A4_HEIGHT - marginY * 2 - gapY * (rows - 1)) / rows;
  const scale = Math.min(cellW / CARD_PRINT_WIDTH, cellH / CARD_PRINT_HEIGHT);
  const cardW = CARD_PRINT_WIDTH * scale;
  const cardH = CARD_PRINT_HEIGHT * scale;

  for (let i = 0; i < Math.min(count, cols * rows); i += 1) {
    const col = i % cols;
    const row = Math.floor(i / cols);
    slots.push({
      x: marginX + col * (cellW + gapX) + (cellW - cardW) / 2,
      y: marginY + row * (cellH + gapY) + (cellH - cardH) / 2,
      width: cardW,
      height: cardH,
      scale,
    });
  }
  return slots;
}

export function pageCount(cardCount) {
  const perPage = POOL_LAYOUT.cols * POOL_LAYOUT.rows;
  return Math.max(1, Math.ceil(cardCount / perPage));
}

export function cardsForPage(items, pageIndex) {
  const perPage = POOL_LAYOUT.cols * POOL_LAYOUT.rows;
  const start = pageIndex * perPage;
  return items.slice(start, start + perPage);
}
